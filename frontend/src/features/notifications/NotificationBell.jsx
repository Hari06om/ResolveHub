import clsx from 'clsx';
import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Spinner from '../../components/common/Spinner.jsx';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../../hooks/queries.js';
import { formatRelative } from '../../utils/format.js';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { data, isLoading } = useNotifications({ limit: 6 });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const unread = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  const openNotification = (notification) => {
    if (!notification.isRead) markRead.mutate(notification._id);
    setOpen(false);
    if (notification.ticket) navigate(`/tickets/${notification.ticket._id}`);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] animate-slide-up overflow-hidden rounded-xl border border-slate-200 bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-navy">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                disabled={markAll.isPending}
              >
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="scrollbar-thin max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center py-8 text-slate-400">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">You are all caught up.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {items.map((n) => (
                  <li key={n._id}>
                    <button
                      type="button"
                      onClick={() => openNotification(n)}
                      className={clsx('flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50', !n.isRead && 'bg-primary-soft/50')}
                    >
                      <span className={clsx('mt-1.5 size-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-primary')} aria-hidden />
                      <span className="min-w-0">
                        <span className={clsx('block text-sm', n.isRead ? 'text-slate-600' : 'font-medium text-navy')}>{n.message}</span>
                        <span className="mt-0.5 block text-xs text-slate-400">{formatRelative(n.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/notifications" onClick={close} className="block border-t border-slate-100 px-4 py-2.5 text-center text-sm font-medium text-primary hover:bg-slate-50">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
