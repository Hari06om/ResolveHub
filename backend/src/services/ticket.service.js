import { Category, Comment, Setting, Ticket, Counter } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import {
  DONE_STATUSES,
  ROLES,
  STATUS,
  STATUS_TRANSITIONS,
  STATUSES_REQUIRING_ASSIGNEE,
} from '../utils/constants.js';
import { escapeRegex, formatReference, pageMeta, paginate, parseReference, sameId } from '../utils/helpers.js';
import { getActivity, logActivity } from './activity.service.js';
import { assignTicket, selectLeastLoadedAgent } from './assignment.service.js';
import { notify, notifyAdmins } from './notification.service.js';
import { computeDeadlines, getSlaTargets, slaFilters, ticketSla } from './sla.service.js';

export const TICKET_POPULATE = [
  { path: 'category', select: 'name isActive' },
  { path: 'createdBy', select: 'name email department' },
  { path: 'assignedTo', select: 'name email isActive isAvailable' },
];

const isStaff = (user) => user.role === ROLES.AGENT || user.role === ROLES.ADMIN;
const isRequester = (ticket, user) => sameId(ticket.createdBy, user);
const isAssignee = (ticket, user) => sameId(ticket.assignedTo, user);

export function serializeTicket(ticket, now = new Date()) {
  const json = typeof ticket.toJSON === 'function' ? ticket.toJSON() : { ...ticket };
  json.sla = ticketSla(json, now);
  return json;
}

/* ------------------------------------------------------------------ */
/* Access rules                                                        */
/* ------------------------------------------------------------------ */

/**
 * Read access:
 * - employee: only tickets they created
 * - agent: tickets assigned to them, plus unassigned Open tickets (to claim)
 * - admin: every ticket
 */
export function canView(ticket, user) {
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.EMPLOYEE) return isRequester(ticket, user);
  if (user.role === ROLES.AGENT) {
    return isAssignee(ticket, user) || (!ticket.assignedTo && ticket.status === STATUS.OPEN);
  }
  return false;
}

/** Statuses the user may move this ticket to right now. */
export function allowedStatusesFor(ticket, user) {
  const transitions = STATUS_TRANSITIONS[ticket.status] ?? [];
  if (user.role === ROLES.ADMIN) {
    return transitions.filter((s) => ticket.assignedTo || !STATUSES_REQUIRING_ASSIGNEE.includes(s));
  }
  if (user.role === ROLES.AGENT) {
    if (!isAssignee(ticket, user)) return [];
    return transitions.filter((s) => s !== STATUS.CLOSED);
  }
  if (user.role === ROLES.EMPLOYEE && isRequester(ticket, user) && ticket.status === STATUS.RESOLVED) {
    // The requester confirms the fix (close) or reopens the incident.
    return transitions.filter((s) => s === STATUS.CLOSED || s === STATUS.IN_PROGRESS);
  }
  return [];
}

function editableFieldsFor(ticket, user) {
  if (ticket.status === STATUS.CLOSED) return [];
  if (user.role === ROLES.ADMIN) return ['title', 'description', 'category', 'priority'];
  if (user.role === ROLES.AGENT) return isAssignee(ticket, user) ? ['category', 'priority'] : [];
  if (user.role === ROLES.EMPLOYEE && isRequester(ticket, user)) {
    return [STATUS.OPEN, STATUS.ASSIGNED].includes(ticket.status)
      ? ['title', 'description', 'category', 'priority']
      : [];
  }
  return [];
}

function canComment(ticket, user) {
  if (ticket.status === STATUS.CLOSED) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.AGENT) return isAssignee(ticket, user);
  return isRequester(ticket, user);
}

export function permissionsFor(ticket, user) {
  return {
    editableFields: editableFieldsFor(ticket, user),
    allowedStatuses: allowedStatusesFor(ticket, user),
    canComment: canComment(ticket, user),
    canAddInternalNote: isStaff(user) && canComment(ticket, user),
    canAssign: user.role === ROLES.ADMIN && !DONE_STATUSES.includes(ticket.status),
    canClaim: user.role === ROLES.AGENT && !ticket.assignedTo && ticket.status === STATUS.OPEN,
  };
}

export async function getTicketForUser(id, user) {
  const ticket = await Ticket.findById(id);
  if (!ticket) throw ApiError.notFound('Ticket not found');
  if (!canView(ticket, user)) throw ApiError.forbidden('You do not have access to this ticket');
  return ticket;
}

async function assertActiveCategory(categoryId) {
  const category = await Category.findById(categoryId).lean();
  if (!category || !category.isActive) {
    throw ApiError.badRequest('Select a valid category.', [{ field: 'category', message: 'Select a valid category' }]);
  }
  return category;
}

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priority: { priorityWeight: -1, createdAt: 1 },
  deadline: { resolutionDeadline: 1 },
  updated: { updatedAt: -1 },
};

export async function listTickets(user, query) {
  const now = new Date();
  const filter = {};
  const and = [];

  // Role scoping is applied first and cannot be widened by query parameters.
  if (user.role === ROLES.EMPLOYEE) {
    filter.createdBy = user._id;
  } else if (user.role === ROLES.AGENT) {
    if (query.scope === 'unassigned') {
      filter.assignedTo = null;
      filter.status = STATUS.OPEN;
    } else {
      filter.assignedTo = user._id;
    }
  } else if (query.assignedTo) {
    if (query.assignedTo === 'me') filter.assignedTo = user._id;
    else if (query.assignedTo === 'unassigned') filter.assignedTo = null;
    else filter.assignedTo = query.assignedTo;
  }

  if (query.status && !filter.status) filter.status = { $in: query.status };
  if (query.priority) filter.priority = { $in: query.priority };
  if (query.category) filter.category = query.category;

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    const or = [{ title: pattern }, { description: pattern }];
    const ref = parseReference(query.search);
    if (ref !== null) or.push({ ticketNumber: ref });
    and.push({ $or: or });
  }

  if (query.sla) and.push(slaFilters[query.sla](now));
  if (and.length) filter.$and = and;

  const { page, limit, skip } = paginate(query);
  const [total, tickets] = await Promise.all([
    Ticket.countDocuments(filter),
    Ticket.find(filter)
      .sort({ ...SORTS[query.sort], _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate(TICKET_POPULATE),
  ]);

  return {
    items: tickets.map((t) => serializeTicket(t, now)),
    pagination: pageMeta({ page, limit, total }),
  };
}

export async function getTicketDetail(ticket, user) {
  const includeInternal = isStaff(user);
  const commentFilter = { ticket: ticket._id };
  // Internal notes are filtered on the server: employees never receive them.
  if (!includeInternal) commentFilter.isInternal = false;

  const [populated, comments, activity] = await Promise.all([
    ticket.populate(TICKET_POPULATE),
    Comment.find(commentFilter).sort({ createdAt: 1, _id: 1 }).populate('author', 'name role').lean(),
    getActivity(ticket._id, { includeInternal }),
  ]);

  return {
    ticket: serializeTicket(populated),
    comments,
    activity,
    permissions: permissionsFor(ticket, user),
  };
}

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

export async function createTicket({ data, file, user }) {
  await assertActiveCategory(data.category);
  const [settings, slaTargets] = await Promise.all([Setting.getGlobal(), getSlaTargets()]);

  const now = new Date();
  const ticketNumber = await Counter.next('ticket');
  const ticket = await Ticket.create({
    ticketNumber,
    title: data.title,
    description: data.description,
    category: data.category,
    priority: data.priority,
    createdBy: user._id,
    ...computeDeadlines(data.priority, now, slaTargets),
    createdAt: now,
    attachments: file
      ? [
          {
            originalName: file.originalname.slice(0, 255),
            storedName: file.filename,
            mimeType: file.mimetype,
            size: file.size,
            uploadedBy: user._id,
          },
        ]
      : [],
  });

  await logActivity({ ticket, performedBy: user, action: 'created', newValue: data.priority });

  let current = ticket;
  if (settings.autoAssign) {
    const agent = await selectLeastLoadedAgent();
    if (agent) {
      current = await assignTicket({ ticket, agentId: agent._id, actor: null, mode: 'auto' });
    }
  }

  if (!current.assignedTo) {
    await notifyAdmins({
      actor: user,
      ticket: current,
      type: 'ticket_created',
      message: `New ${data.priority.toLowerCase()} priority ticket ${formatReference(ticketNumber)} needs assignment.`,
    });
  }

  await current.populate(TICKET_POPULATE);
  return serializeTicket(current);
}

export async function updateTicket({ ticket, user, data }) {
  const allowed = editableFieldsFor(ticket, user);
  const rejected = Object.keys(data).filter((field) => !allowed.includes(field));
  if (rejected.length) {
    throw ApiError.forbidden(
      allowed.length
        ? `You cannot change: ${rejected.join(', ')}.`
        : 'You cannot edit this ticket in its current state.',
    );
  }

  const ref = formatReference(ticket.ticketNumber);
  const changes = [];

  if (data.category && !sameId(data.category, ticket.category)) {
    const [previous, next] = await Promise.all([
      Category.findById(ticket.category).select('name').lean(),
      assertActiveCategory(data.category),
    ]);
    ticket.category = data.category;
    changes.push({ action: 'category_changed', previousValue: previous?.name, newValue: next.name });
  }

  if (data.priority && data.priority !== ticket.priority) {
    const slaTargets = await getSlaTargets();
    const deadlines = computeDeadlines(data.priority, ticket.createdAt, slaTargets);
    changes.push({ action: 'priority_changed', previousValue: ticket.priority, newValue: data.priority });
    ticket.priority = data.priority;
    ticket.resolutionDeadline = deadlines.resolutionDeadline;
    if (!ticket.firstResponseAt) ticket.responseDeadline = deadlines.responseDeadline;
  }

  const detailFields = ['title', 'description'].filter((f) => data[f] !== undefined && data[f] !== ticket[f]);
  if (detailFields.length) {
    for (const field of detailFields) ticket[field] = data[field];
    changes.push({ action: 'details_updated', newValue: detailFields.join(', ') });
  }

  if (!changes.length) {
    await ticket.populate(TICKET_POPULATE);
    return serializeTicket(ticket);
  }

  await ticket.save();
  for (const change of changes) {
    await logActivity({ ticket, performedBy: user, ...change });
  }

  const priorityChange = changes.find((c) => c.action === 'priority_changed');
  if (priorityChange) {
    await notify({
      recipients: [ticket.createdBy, ticket.assignedTo],
      actor: user,
      ticket,
      type: 'priority_changed',
      message: `${ref} priority changed from ${priorityChange.previousValue} to ${priorityChange.newValue}.`,
    });
  }

  await ticket.populate(TICKET_POPULATE);
  return serializeTicket(ticket);
}

export async function changeStatus({ ticket, user, status }) {
  if (status === ticket.status) throw ApiError.badRequest(`Ticket is already ${status}.`);
  if (status === STATUS.ASSIGNED) {
    throw ApiError.badRequest('Use the assignment action to assign a ticket.');
  }
  if (!(STATUS_TRANSITIONS[ticket.status] ?? []).includes(status)) {
    throw ApiError.badRequest(`Cannot change status from ${ticket.status} to ${status}.`);
  }
  if (STATUSES_REQUIRING_ASSIGNEE.includes(status) && !ticket.assignedTo) {
    throw ApiError.badRequest('Assign the ticket to an agent before changing it to this status.');
  }
  if (!allowedStatusesFor(ticket, user).includes(status)) {
    throw ApiError.forbidden('You are not allowed to make this status change.');
  }

  const now = new Date();
  const previous = ticket.status;
  const reopening = previous === STATUS.RESOLVED && status === STATUS.IN_PROGRESS;

  ticket.status = status;
  if (status === STATUS.RESOLVED) ticket.resolvedAt = now;
  if (status === STATUS.CLOSED) ticket.closedAt = now;
  if (reopening) ticket.resolvedAt = null;
  if (status === STATUS.IN_PROGRESS && isStaff(user) && !ticket.firstResponseAt) ticket.firstResponseAt = now;
  await ticket.save();

  let action = 'status_changed';
  if (status === STATUS.RESOLVED) action = 'resolved';
  else if (status === STATUS.CLOSED) action = 'closed';
  else if (reopening) action = 'reopened';
  await logActivity({ ticket, performedBy: user, action, previousValue: previous, newValue: status });

  const ref = formatReference(ticket.ticketNumber);
  const verb = reopening ? 'was reopened' : `is now ${status}`;
  await notify({
    recipients: [ticket.createdBy, ticket.assignedTo],
    actor: user,
    ticket,
    type: 'status_changed',
    message: `${ref} "${ticket.title}" ${verb}.`,
  });

  await ticket.populate(TICKET_POPULATE);
  return serializeTicket(ticket);
}

export async function addComment({ ticket, user, message, isInternal }) {
  if (isInternal && !isStaff(user)) {
    throw ApiError.forbidden('Only support staff can add internal notes.');
  }
  if (ticket.status === STATUS.CLOSED) {
    throw ApiError.badRequest('This ticket is closed and no longer accepts replies.');
  }
  if (!canComment(ticket, user)) {
    throw ApiError.forbidden(
      user.role === ROLES.AGENT ? 'Claim or be assigned this ticket before replying.' : 'You cannot reply to this ticket.',
    );
  }

  const comment = await Comment.create({ ticket: ticket._id, author: user._id, message, isInternal });

  if (!isInternal && isStaff(user) && !ticket.firstResponseAt) {
    ticket.firstResponseAt = comment.createdAt;
    await ticket.save();
  }

  await logActivity({
    ticket,
    performedBy: user,
    action: 'comment_added',
    newValue: isInternal ? 'Internal note' : 'Public reply',
    isInternal,
  });

  const ref = formatReference(ticket.ticketNumber);
  if (isInternal) {
    await notify({
      recipients: [ticket.assignedTo],
      actor: user,
      ticket,
      type: 'internal_note',
      message: `${user.name} added an internal note on ${ref}.`,
    });
  } else {
    await notify({
      recipients: [ticket.createdBy, ticket.assignedTo],
      actor: user,
      ticket,
      type: 'comment_added',
      message: `${user.name} replied on ${ref} "${ticket.title}".`,
    });
  }

  await comment.populate('author', 'name role');
  return comment.toJSON();
}

export async function assign({ ticket, user, body }) {
  let agentId = body.agentId;
  if (body.auto) {
    const agent = await selectLeastLoadedAgent();
    if (!agent) throw ApiError.badRequest('No active, available agents to assign to.');
    if (sameId(agent._id, ticket.assignedTo)) {
      throw ApiError.badRequest('The current assignee already has the lowest workload.');
    }
    agentId = agent._id;
  }
  const updated = await assignTicket({ ticket, agentId, actor: user, mode: body.auto ? 'auto' : 'manual' });
  await updated.populate(TICKET_POPULATE);
  return serializeTicket(updated);
}

export async function claim({ ticket, user }) {
  if (ticket.assignedTo || ticket.status !== STATUS.OPEN) {
    throw ApiError.conflict('This ticket has already been picked up.');
  }
  const updated = await assignTicket({ ticket, agentId: user._id, actor: user, mode: 'claim' });
  await updated.populate(TICKET_POPULATE);
  return serializeTicket(updated);
}
