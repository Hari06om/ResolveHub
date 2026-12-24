import { ActivityLog } from '../models/index.js';

export function logActivity({ ticket, performedBy = null, action, previousValue = null, newValue = null, isInternal = false }) {
  return ActivityLog.create({
    ticket: ticket._id ?? ticket,
    performedBy: performedBy?._id ?? performedBy,
    action,
    previousValue: previousValue === null || previousValue === undefined ? null : String(previousValue),
    newValue: newValue === null || newValue === undefined ? null : String(newValue),
    isInternal,
  });
}

export function getActivity(ticketId, { includeInternal }) {
  const filter = { ticket: ticketId };
  if (!includeInternal) filter.isInternal = false;
  return ActivityLog.find(filter).sort({ createdAt: 1, _id: 1 }).populate('performedBy', 'name role').lean();
}
