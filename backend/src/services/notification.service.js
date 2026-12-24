import { Notification, User } from '../models/index.js';
import { ROLES } from '../utils/constants.js';
import { sameId } from '../utils/helpers.js';

/**
 * Creates in-app notifications. The actor never notifies themselves and
 * duplicate recipients are collapsed.
 */
export async function notify({ recipients, actor = null, ticket = null, type, message }) {
  const seen = new Set();
  const docs = [];
  for (const recipient of recipients) {
    if (!recipient) continue;
    const id = String(recipient._id ?? recipient);
    if (seen.has(id) || (actor && sameId(actor, id))) continue;
    seen.add(id);
    docs.push({ recipient: id, ticket: ticket?._id ?? ticket, type, message: message.slice(0, 300) });
  }
  if (docs.length) await Notification.insertMany(docs);
}

export async function notifyAdmins(payload) {
  const admins = await User.find({ role: ROLES.ADMIN, isActive: true }).select('_id').lean();
  await notify({ ...payload, recipients: admins.map((a) => a._id) });
}
