import clsx from 'clsx';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../../hooks/queries.js';
import { formatDateTime, formatRelative } from '../../utils/format.js';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useNotifications({ page, limit: 15, unread: filter === 'unread' ? 'true' : undefined });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const open = (n) => {
    if (!n.isRead) markRead.mutate(n._id);
    if (n.ticket) navigate(`/tickets/${n.ticket._id}`);
  };

  const items = data?.items ?? [];

  return (
    <PageContainer size="md">
      <PageHeader
        title="Notifications"
        description={data ? `${data.unreadCount} unread` : 'Updates about your tickets.'}
        actions={
          <Button
            variant="secondary"
            icon={CheckCheck}
            disabled={!data?.unreadCount}
            loading={markAll.isPending}
            onClick={() => markAll.mutate(undefined, { onSuccess: () => toast.success('All notifications marked as read.') })}
          >
            Mark all as read
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="flex gap-1 border-b border-slate-100 p-2" role="tablist" aria-label="Filter notifications">
          {['all', 'unread'].map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              onClick={() => {
                setFilter(value);
                setPage(1);
              }}
              className={clsx('rounded-md px-3 py-1.5 text-sm font-medium capitalize', filter === value ? 'bg-primary-soft text-primary' : 'text-slate-500 hover:bg-slate-50')}
            >
              {value}
            </button>
          ))}
        </div>
        {isLoading ? (
          <SkeletonRows />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'} description="You will be notified about assignments, replies and status changes." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((n) => (
              <li key={n._id}>
                <button type="button" onClick={() => open(n)} className={clsx('flex w-full gap-4 px-5 py-4 text-left hover:bg-slate-50', !n.isRead && 'bg-primary-soft/40')}>
                  <span className={clsx('mt-1.5 size-2 shrink-0 rounded-full', n.isRead ? 'bg-slate-200' : 'bg-primary')} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className={clsx('block text-sm', n.isRead ? 'text-slate-600' : 'font-medium text-navy')}>{n.message}</span>
                    <span className="mt-1 block text-xs text-slate-400" title={formatDateTime(n.createdAt)}>
                      {formatRelative(n.createdAt)}
                      {n.ticket && ` · ${n.ticket.status}`}
                    </span>
                  </span>
                  {!n.isRead && <span className="sr-only">Unread</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Pagination pagination={data?.pagination} onPageChange={setPage} />
      </Card>
    </PageContainer>
  );
}
