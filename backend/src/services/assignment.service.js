import { Ticket, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ACTIVE_STATUSES, DONE_STATUSES, ROLES, STATUS } from '../utils/constants.js';
import { formatReference, sameId } from '../utils/helpers.js';
import { logActivity } from './activity.service.js';
import { notify } from './notification.service.js';

/**
 * Returns agents with their current active workload.
 * "Active" = Open, Assigned, In Progress or On Hold (Resolved/Closed excluded).
 */
export async function getAgentWorkloads({ onlyEligible = false } = {}) {
  const filter = { role: ROLES.AGENT };
  if (onlyEligible) Object.assign(filter, { isActive: true, isAvailable: true });
  const agents = await User.find(filter).sort({ _id: 1 }).lean();
  if (!agents.length) return [];

  const counts = await Ticket.aggregate([
    { $match: { assignedTo: { $in: agents.map((a) => a._id) }, status: { $in: ACTIVE_STATUSES } } },
    { $group: { _id: '$assignedTo', active: { $sum: 1 } } },
  ]);
  const byAgent = new Map(counts.map((c) => [String(c._id), c.active]));
  return agents.map(({ passwordHash: _omit, ...agent }) => ({
    ...agent,
    activeTickets: byAgent.get(String(agent._id)) ?? 0,
  }));
}

/**
 * Workload-based selection: the eligible agent (active + available) with the
 * fewest active tickets. Ties are broken by the oldest lastAssignedAt (never
 * assigned first), then by the stable user id.
 */
export async function selectLeastLoadedAgent() {
  const candidates = await getAgentWorkloads({ onlyEligible: true });
  if (!candidates.length) return null;
  const time = (date) => (date ? new Date(date).getTime() : 0);
  candidates.sort(
    (a, b) =>
      a.activeTickets - b.activeTickets ||
      time(a.lastAssignedAt) - time(b.lastAssignedAt) ||
      String(a._id).localeCompare(String(b._id)),
  );
  return candidates[0];
}

/**
 * Assigns (or reassigns) a ticket. The update is conditional on the ticket's
 * current assignee so two concurrent assignments cannot silently overwrite
 * each other; the loser receives a 409.
 *
 * @param {'manual'|'auto'|'claim'} mode
 */
export async function assignTicket({ ticket, agentId, actor = null, mode = 'manual' }) {
  if (DONE_STATUSES.includes(ticket.status)) {
    throw ApiError.badRequest('Resolved or closed tickets cannot be reassigned.');
  }

  const agent = await User.findById(agentId);
  if (!agent || agent.role !== ROLES.AGENT) {
    throw ApiError.badRequest('Selected user is not a support agent.', [{ field: 'agentId', message: 'Choose a support agent' }]);
  }
  if (!agent.isActive) {
    throw ApiError.badRequest('Selected agent account is deactivated.', [{ field: 'agentId', message: 'Agent is deactivated' }]);
  }
  if (sameId(ticket.assignedTo, agent)) {
    throw ApiError.badRequest('Ticket is already assigned to this agent.');
  }

  const previousAssigneeId = ticket.assignedTo?._id ?? ticket.assignedTo ?? null;
  const previousAssignee = previousAssigneeId ? await User.findById(previousAssigneeId).select('name').lean() : null;
  const now = new Date();
  const nextStatus = ticket.status === STATUS.OPEN ? STATUS.ASSIGNED : ticket.status;

  const updated = await Ticket.findOneAndUpdate(
    { _id: ticket._id, assignedTo: previousAssigneeId, status: { $nin: DONE_STATUSES } },
    { $set: { assignedTo: agent._id, assignedAt: now, status: nextStatus } },
    { returnDocument: 'after' },
  );
  if (!updated) {
    throw ApiError.conflict('This ticket was updated by someone else. Refresh and try again.');
  }

  await User.updateOne({ _id: agent._id }, { $set: { lastAssignedAt: now } });

  const action = previousAssignee ? 'reassigned' : mode === 'claim' ? 'claimed' : 'assigned';
  await logActivity({
    ticket: updated,
    performedBy: actor,
    action,
    previousValue: previousAssignee?.name ?? null,
    newValue: mode === 'auto' ? `${agent.name} (auto-assigned by workload)` : agent.name,
  });
  if (nextStatus !== ticket.status) {
    await logActivity({
      ticket: updated,
      performedBy: actor,
      action: 'status_changed',
      previousValue: ticket.status,
      newValue: nextStatus,
    });
  }

  const ref = formatReference(updated.ticketNumber);
  await notify({
    recipients: [agent._id],
    actor,
    ticket: updated,
    type: 'ticket_assigned',
    message: `${ref} "${updated.title}" has been assigned to you.`,
  });
  await notify({
    recipients: [updated.createdBy],
    actor,
    ticket: updated,
    type: 'ticket_assigned',
    message: `${ref} is now being handled by ${agent.name}.`,
  });

  return updated;
}
