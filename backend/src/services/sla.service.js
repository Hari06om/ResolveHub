import { Setting } from '../models/index.js';
import { ACTIVE_STATUSES, DUE_SOON_RATIO } from '../utils/constants.js';
import { addHours } from '../utils/helpers.js';

/**
 * SLA rules (MVP):
 * - Deadlines use calendar hours from ticket creation (no business-hours calendar).
 * - Response clock stops at the first staff response (public reply or moving to In Progress).
 * - Resolution clock stops when the ticket is resolved (or closed without resolution).
 * - The clock is not paused while a ticket is On Hold.
 * - A running clock is "due soon" once 75% of its window has elapsed.
 */

export async function getSlaTargets() {
  const settings = await Setting.getGlobal();
  return settings.toObject().sla;
}

export function computeDeadlines(priority, from, slaTargets) {
  const target = slaTargets[priority];
  return {
    responseDeadline: addHours(from, target.responseHours),
    resolutionDeadline: addHours(from, target.resolutionHours),
  };
}

export function evaluateClock({ start, deadline, completedAt, now = new Date() }) {
  const deadlineMs = new Date(deadline).getTime();
  if (completedAt) {
    const done = new Date(completedAt).getTime();
    return { state: done <= deadlineMs ? 'met' : 'breached', deadline, completedAt, remainingMs: null };
  }
  const remainingMs = deadlineMs - now.getTime();
  if (remainingMs < 0) return { state: 'breached', deadline, completedAt: null, remainingMs };
  const windowMs = deadlineMs - new Date(start).getTime();
  const state = remainingMs <= windowMs * DUE_SOON_RATIO ? 'due_soon' : 'on_track';
  return { state, deadline, completedAt: null, remainingMs };
}

export function ticketSla(ticket, now = new Date()) {
  const resolutionDone = ticket.resolvedAt || ticket.closedAt || null;
  const responseDone = ticket.firstResponseAt || resolutionDone;
  return {
    response: evaluateClock({
      start: ticket.createdAt,
      deadline: ticket.responseDeadline,
      completedAt: responseDone,
      now,
    }),
    resolution: evaluateClock({
      start: ticket.createdAt,
      deadline: ticket.resolutionDeadline,
      completedAt: resolutionDone,
      now,
    }),
  };
}

/** MongoDB filter fragments for SLA state of active tickets. */
export const slaFilters = {
  breached: (now = new Date()) => ({
    status: { $in: ACTIVE_STATUSES },
    resolutionDeadline: { $lt: now },
  }),
  due_soon: (now = new Date()) => ({
    status: { $in: ACTIVE_STATUSES },
    resolutionDeadline: { $gte: now },
    $expr: {
      $lte: [
        { $subtract: ['$resolutionDeadline', now] },
        { $multiply: [{ $subtract: ['$resolutionDeadline', '$createdAt'] }, DUE_SOON_RATIO] },
      ],
    },
  }),
};
