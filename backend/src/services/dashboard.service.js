import { Ticket } from '../models/index.js';
import { ACTIVE_STATUSES, DONE_STATUSES, PRIORITY_VALUES, ROLES, STATUS, STATUS_VALUES } from '../utils/constants.js';
import { HOUR_MS, round } from '../utils/helpers.js';
import { getAgentWorkloads } from './assignment.service.js';
import { slaFilters } from './sla.service.js';
import { serializeTicket, TICKET_POPULATE } from './ticket.service.js';

async function statusCounts(match) {
  const rows = await Ticket.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(STATUS_VALUES.map((s) => [s, 0]));
  for (const row of rows) counts[row._id] = row.count;
  return counts;
}

const sum = (counts, statuses) => statuses.reduce((total, s) => total + (counts[s] ?? 0), 0);

async function recentTickets(match, limit, sort = { updatedAt: -1 }) {
  const now = new Date();
  const tickets = await Ticket.find(match).sort(sort).limit(limit).populate(TICKET_POPULATE);
  return tickets.map((t) => serializeTicket(t, now));
}

export async function employeeDashboard(user) {
  const match = { createdBy: user._id };
  const counts = await statusCounts(match);
  return {
    role: ROLES.EMPLOYEE,
    counts: {
      awaiting: sum(counts, [STATUS.OPEN, STATUS.ASSIGNED]),
      inProgress: counts[STATUS.IN_PROGRESS],
      onHold: counts[STATUS.ON_HOLD],
      resolved: sum(counts, DONE_STATUSES),
      total: sum(counts, STATUS_VALUES),
    },
    byStatus: counts,
    recent: await recentTickets(match, 5),
  };
}

export async function agentDashboard(user) {
  const now = new Date();
  const match = { assignedTo: user._id };
  const [counts, dueSoon, overdue, unassigned, queue] = await Promise.all([
    statusCounts(match),
    Ticket.countDocuments({ ...match, ...slaFilters.due_soon(now) }),
    Ticket.countDocuments({ ...match, ...slaFilters.breached(now) }),
    Ticket.countDocuments({ assignedTo: null, status: STATUS.OPEN }),
    recentTickets({ ...match, status: { $in: ACTIVE_STATUSES } }, 8, { resolutionDeadline: 1 }),
  ]);
  return {
    role: ROLES.AGENT,
    counts: {
      active: sum(counts, ACTIVE_STATUSES),
      assigned: counts[STATUS.ASSIGNED],
      inProgress: counts[STATUS.IN_PROGRESS],
      onHold: counts[STATUS.ON_HOLD],
      resolved: sum(counts, DONE_STATUSES),
      dueSoon,
      overdue,
      unassigned,
    },
    byStatus: counts,
    queue,
  };
}

export async function adminDashboard() {
  const now = new Date();
  const [counts, overdue, dueSoon, unassigned, priorityRows, categoryRows, resolutionRows, workloads, resolvedByAgent, recent] =
    await Promise.all([
      statusCounts({}),
      Ticket.countDocuments(slaFilters.breached(now)),
      Ticket.countDocuments(slaFilters.due_soon(now)),
      Ticket.countDocuments({ assignedTo: null, status: { $in: ACTIVE_STATUSES } }),
      Ticket.aggregate([
        { $match: { status: { $in: ACTIVE_STATUSES } } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Ticket.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        { $project: { _id: 0, name: { $ifNull: ['$category.name', 'Unknown'] }, count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Ticket.aggregate([
        { $match: { resolvedAt: { $ne: null } } },
        {
          $group: {
            _id: null,
            avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } },
            total: { $sum: 1 },
            met: { $sum: { $cond: [{ $lte: ['$resolvedAt', '$resolutionDeadline'] }, 1, 0] } },
          },
        },
      ]),
      getAgentWorkloads(),
      Ticket.aggregate([
        { $match: { assignedTo: { $ne: null }, status: { $in: DONE_STATUSES } } },
        { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
      ]),
      recentTickets({}, 6, { createdAt: -1 }),
    ]);

  const priorityMap = new Map(priorityRows.map((r) => [r._id, r.count]));
  const resolvedMap = new Map(resolvedByAgent.map((r) => [String(r._id), r.count]));
  const resolution = resolutionRows[0];

  return {
    role: ROLES.ADMIN,
    counts: {
      total: sum(counts, STATUS_VALUES),
      active: sum(counts, ACTIVE_STATUSES),
      unassigned,
      overdue,
      dueSoon,
      resolved: sum(counts, DONE_STATUSES),
    },
    byStatus: STATUS_VALUES.map((status) => ({ status, count: counts[status] })),
    byPriority: PRIORITY_VALUES.map((priority) => ({ priority, count: priorityMap.get(priority) ?? 0 })),
    byCategory: categoryRows,
    avgResolutionHours: resolution ? round(resolution.avgMs / HOUR_MS) : null,
    slaCompliance: resolution && resolution.total ? round((resolution.met / resolution.total) * 100) : null,
    agentWorkload: workloads
      .map((agent) => ({
        _id: agent._id,
        name: agent.name,
        email: agent.email,
        isActive: agent.isActive,
        isAvailable: agent.isAvailable,
        activeTickets: agent.activeTickets,
        resolvedTickets: resolvedMap.get(String(agent._id)) ?? 0,
      }))
      .sort((a, b) => b.activeTickets - a.activeTickets),
    recent,
  };
}

export function dashboardFor(user) {
  if (user.role === ROLES.ADMIN) return adminDashboard();
  if (user.role === ROLES.AGENT) return agentDashboard(user);
  return employeeDashboard(user);
}
