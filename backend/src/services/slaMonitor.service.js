import { Ticket } from '../models/index.js';
import { ACTIVE_STATUSES } from '../utils/constants.js';
import { pageMeta } from '../utils/helpers.js';
import { getSlaTargets } from './sla.service.js';
import { serializeTicket, TICKET_POPULATE } from './ticket.service.js';

/**
 * Active tickets with live SLA state, filterable by priority, agent and state.
 * SLA state is evaluated in application code for clarity; this is fine at
 * service-desk scale (active tickets only).
 */
export async function slaMonitor(query) {
  const now = new Date();
  // Only active tickets have a running SLA clock.
  const filter = {
    status: ACTIVE_STATUSES.includes(query.status) ? query.status : { $in: ACTIVE_STATUSES },
  };
  if (query.priority) filter.priority = query.priority;
  if (query.agent) filter.assignedTo = query.agent === 'unassigned' ? null : query.agent;

  const tickets = await Ticket.find(filter).sort({ resolutionDeadline: 1, _id: 1 }).populate(TICKET_POPULATE);
  const rows = tickets.map((t) => serializeTicket(t, now));

  const summary = { total: rows.length, breached: 0, due_soon: 0, on_track: 0, responseBreached: 0 };
  for (const row of rows) {
    summary[row.sla.resolution.state] += 1;
    if (row.sla.response.state === 'breached') summary.responseBreached += 1;
  }

  const filtered = query.state ? rows.filter((r) => r.sla.resolution.state === query.state) : rows;
  const start = (query.page - 1) * query.limit;

  return {
    summary,
    targets: await getSlaTargets(),
    items: filtered.slice(start, start + query.limit),
    pagination: pageMeta({ page: query.page, limit: query.limit, total: filtered.length }),
  };
}
