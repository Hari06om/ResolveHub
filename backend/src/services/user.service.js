import { Ticket, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ACTIVE_STATUSES, DONE_STATUSES, ROLES } from '../utils/constants.js';
import { escapeRegex, pageMeta, paginate, sameId } from '../utils/helpers.js';
import { getAgentWorkloads } from './assignment.service.js';

export async function listUsers(query) {
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { department: pattern }];
  }
  const { page, limit, skip } = paginate(query);
  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
  ]);
  return { items: users.map((u) => u.toJSON()), pagination: pageMeta({ page, limit, total }) };
}

export async function createUser(data) {
  const exists = await User.exists({ email: data.email });
  if (exists) {
    throw ApiError.conflict('An account with this email already exists.', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }
  const user = await User.create({
    name: data.name,
    email: data.email,
    department: data.department,
    role: data.role,
    passwordHash: await User.hashPassword(data.password),
  });
  return user.toJSON();
}

export async function updateUser({ id, actor, data }) {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');

  const isSelf = sameId(user, actor);
  if (isSelf && data.isActive === false) throw ApiError.badRequest('You cannot deactivate your own account.');
  if (isSelf && data.role && data.role !== user.role) throw ApiError.badRequest('You cannot change your own role.');

  const losingAdmin =
    user.role === ROLES.ADMIN && ((data.role && data.role !== ROLES.ADMIN) || data.isActive === false);
  if (losingAdmin) {
    const otherAdmins = await User.countDocuments({ role: ROLES.ADMIN, isActive: true, _id: { $ne: user._id } });
    if (!otherAdmins) throw ApiError.badRequest('At least one active administrator is required.');
  }

  // Demoting an agent with open work would orphan their tickets.
  if (user.role === ROLES.AGENT && data.role && data.role !== ROLES.AGENT) {
    const active = await Ticket.countDocuments({ assignedTo: user._id, status: { $in: ACTIVE_STATUSES } });
    if (active) {
      throw ApiError.badRequest(`Reassign this agent's ${active} active ticket(s) before changing their role.`);
    }
  }

  Object.assign(user, data);
  await user.save();
  return user.toJSON();
}

export async function listAgents() {
  const [workloads, resolvedRows] = await Promise.all([
    getAgentWorkloads(),
    Ticket.aggregate([
      { $match: { assignedTo: { $ne: null }, status: { $in: DONE_STATUSES } } },
      { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
    ]),
  ]);
  const resolvedMap = new Map(resolvedRows.map((r) => [String(r._id), r.count]));
  return workloads.map((agent) => ({
    ...agent,
    resolvedTickets: resolvedMap.get(String(agent._id)) ?? 0,
  }));
}
