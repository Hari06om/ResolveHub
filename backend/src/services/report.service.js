import { Ticket } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { PRIORITY_VALUES } from '../utils/constants.js';
import { HOUR_MS, round } from '../utils/helpers.js';
import { getAgentWorkloads } from './assignment.service.js';
import { slaFilters } from './sla.service.js';

const DAY_MS = 24 * HOUR_MS;
const MAX_RANGE_DAYS = 366;

const startOfUtcDay = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
const dayKey = (date) => date.toISOString().slice(0, 10);

/** Resolves the inclusive UTC date range. Defaults to the last 30 days. */
export function resolveRange({ from, to }) {
  const end = startOfUtcDay(to ?? new Date());
  const start = startOfUtcDay(from ?? new Date(end.getTime() - 29 * DAY_MS));
  if (start > end) throw ApiError.badRequest('"from" must be on or before "to".');
  const days = Math.round((end - start) / DAY_MS) + 1;
  if (days > MAX_RANGE_DAYS) throw ApiError.badRequest(`Date range cannot exceed ${MAX_RANGE_DAYS} days.`);
  return { start, endExclusive: new Date(end.getTime() + DAY_MS), days };
}

const dailyGroup = (field) => ({ $dateToString: { format: '%Y-%m-%d', date: `$${field}`, timezone: 'UTC' } });

export async function buildReport(query) {
  const { start, endExclusive, days } = resolveRange(query);
  const createdInRange = { createdAt: { $gte: start, $lt: endExclusive } };
  const resolvedInRange = { resolvedAt: { $gte: start, $lt: endExclusive } };
  const resolutionMs = { $subtract: ['$resolvedAt', '$createdAt'] };
  const metResolution = { $cond: [{ $lte: ['$resolvedAt', '$resolutionDeadline'] }, 1, 0] };

  const [createdDaily, resolvedDaily, slaRows, firstResponseRows, priorityRows, categoryRows, agentRows, workloads, breachedNow] =
    await Promise.all([
      Ticket.aggregate([{ $match: createdInRange }, { $group: { _id: dailyGroup('createdAt'), count: { $sum: 1 } } }]),
      Ticket.aggregate([
        { $match: resolvedInRange },
        { $group: { _id: dailyGroup('resolvedAt'), count: { $sum: 1 }, avgMs: { $avg: resolutionMs } } },
      ]),
      Ticket.aggregate([
        { $match: resolvedInRange },
        { $group: { _id: '$priority', total: { $sum: 1 }, met: { $sum: metResolution }, avgMs: { $avg: resolutionMs } } },
      ]),
      Ticket.aggregate([
        { $match: { ...createdInRange, firstResponseAt: { $ne: null } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            met: { $sum: { $cond: [{ $lte: ['$firstResponseAt', '$responseDeadline'] }, 1, 0] } },
          },
        },
      ]),
      Ticket.aggregate([{ $match: createdInRange }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Ticket.aggregate([
        { $match: createdInRange },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        { $project: { _id: 0, name: { $ifNull: ['$category.name', 'Unknown'] }, count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Ticket.aggregate([
        { $match: { ...resolvedInRange, assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', resolved: { $sum: 1 }, met: { $sum: metResolution }, avgMs: { $avg: resolutionMs } } },
      ]),
      getAgentWorkloads(),
      Ticket.countDocuments(slaFilters.breached(new Date())),
    ]);

  // Fill every day in the range so charts show gaps as zero.
  const createdMap = new Map(createdDaily.map((r) => [r._id, r.count]));
  const resolvedMap = new Map(resolvedDaily.map((r) => [r._id, r]));
  const daily = Array.from({ length: days }, (_, index) => {
    const key = dayKey(new Date(start.getTime() + index * DAY_MS));
    const resolved = resolvedMap.get(key);
    return {
      date: key,
      created: createdMap.get(key) ?? 0,
      resolved: resolved?.count ?? 0,
      avgResolutionHours: resolved ? round(resolved.avgMs / HOUR_MS) : null,
    };
  });

  const slaMap = new Map(slaRows.map((r) => [r._id, r]));
  const totalResolved = slaRows.reduce((acc, r) => acc + r.total, 0);
  const totalMet = slaRows.reduce((acc, r) => acc + r.met, 0);
  const weightedMs = slaRows.reduce((acc, r) => acc + r.avgMs * r.total, 0);
  const firstResponse = firstResponseRows[0];
  const priorityMap = new Map(priorityRows.map((r) => [r._id, r.count]));
  const agentMap = new Map(agentRows.map((r) => [String(r._id), r]));

  return {
    range: {
      from: dayKey(start),
      to: dayKey(new Date(endExclusive.getTime() - DAY_MS)),
      days,
      timezone: 'UTC',
    },
    summary: {
      created: daily.reduce((acc, d) => acc + d.created, 0),
      resolved: totalResolved,
      avgResolutionHours: totalResolved ? round(weightedMs / totalResolved / HOUR_MS) : null,
      slaCompliance: totalResolved ? round((totalMet / totalResolved) * 100) : null,
      responseCompliance: firstResponse?.total ? round((firstResponse.met / firstResponse.total) * 100) : null,
      breachedNow,
    },
    daily,
    slaByPriority: PRIORITY_VALUES.map((priority) => {
      const row = slaMap.get(priority);
      return {
        priority,
        resolved: row?.total ?? 0,
        met: row?.met ?? 0,
        compliance: row?.total ? round((row.met / row.total) * 100) : null,
        avgResolutionHours: row ? round(row.avgMs / HOUR_MS) : null,
      };
    }),
    byPriority: PRIORITY_VALUES.map((priority) => ({ priority, count: priorityMap.get(priority) ?? 0 })),
    byCategory: categoryRows,
    agents: workloads.map((agent) => {
      const row = agentMap.get(String(agent._id));
      return {
        _id: agent._id,
        name: agent.name,
        isActive: agent.isActive,
        activeTickets: agent.activeTickets,
        resolved: row?.resolved ?? 0,
        slaCompliance: row?.resolved ? round((row.met / row.resolved) * 100) : null,
        avgResolutionHours: row ? round(row.avgMs / HOUR_MS) : null,
      };
    }),
  };
}
