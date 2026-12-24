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
        className="relative rounded-full bg-sand p-3 text-ink/75 hover:bg-black/[0.08] hover:text-ink"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-5 font-bold text-white ring-2 ring-canvas">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(24rem,calc(100vw-2rem))] animate-slide-up overflow-hidden rounded-panel bg-canvas shadow-pop ring-1 ring-black/5">
          <div className="flex items-center justify-between border-b border-black/[0.07] px-4 py-3">
            <p className="font-serif text-xl text-ink">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink underline-offset-2 hover:underline"
                disabled={markAll.isPending}
              >
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="scrollbar-thin max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center py-8 text-ink/45">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink/60">You are all caught up.</p>
            ) : (
              <ul className="divide-y divide-black/[0.07]">
                {items.map((n) => (
                  <li key={n._id}>
                    <button
                      type="button"
                      onClick={() => openNotification(n)}
                      className={clsx('flex w-full gap-3 px-4 py-3 text-left hover:bg-black/[0.03]', !n.isRead && 'bg-sand/60')}
                    >
                      <span className={clsx('mt-1.5 size-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-olive')} aria-hidden />
                      <span className="min-w-0">
                        <span className={clsx('block text-sm', n.isRead ? 'text-ink/70' : 'font-medium text-ink')}>{n.message}</span>
                        <span className="mt-0.5 block text-xs text-ink/45">{formatRelative(n.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/notifications" onClick={close} className="block border-t border-black/[0.07] px-4 py-3 text-center text-sm font-bold text-ink hover:bg-black/[0.03]">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
