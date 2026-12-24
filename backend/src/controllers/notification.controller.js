import { Notification } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { pageMeta, paginate } from '../utils/helpers.js';

export async function listNotifications(req, res) {
  const filter = { recipient: req.user._id };
  if (req.valid.query.unread) filter.isRead = false;
  const { page, limit, skip } = paginate(req.valid.query);
  const [total, unreadCount, items] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    Notification.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('ticket', 'ticketNumber title status')
      .lean(),
  ]);
  res.json({ items, unreadCount, pagination: pageMeta({ page, limit, total }) });
}

export async function markNotificationRead(req, res) {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.valid.params.id, recipient: req.user._id },
    { $set: { isRead: true } },
    { returnDocument: 'after' },
  );
  if (!notification) throw ApiError.notFound('Notification not found');
  res.json({ notification });
}

export async function markAllNotificationsRead(req, res) {
  const result = await Notification.updateMany({ recipient: req.user._id, isRead: false }, { $set: { isRead: true } });
  res.json({ updated: result.modifiedCount });
}
