import clsx from 'clsx';
import { ArrowRightLeft, CircleCheck, CirclePlus, Flag, Hand, Lock, MessageSquare, Pencil, RotateCcw, Tags, UserCheck, XCircle } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDateTime, formatRelative } from '../../utils/format.js';

const ACTIONS = {
  created: { icon: CirclePlus, tone: 'bg-sky-100 text-sky-700', text: (a) => `created the ticket with ${a.newValue} priority` },
  assigned: { icon: UserCheck, tone: 'bg-violet-100 text-violet-700', text: (a) => `assigned the ticket to ${a.newValue}` },
  reassigned: { icon: ArrowRightLeft, tone: 'bg-violet-100 text-violet-700', text: (a) => `reassigned the ticket from ${a.previousValue} to ${a.newValue}` },
  claimed: { icon: Hand, tone: 'bg-violet-100 text-violet-700', text: () => 'claimed the ticket from the unassigned queue' },
  status_changed: { icon: ArrowRightLeft, tone: 'bg-blue-100 text-blue-700', text: (a) => `changed status from ${a.previousValue} to ${a.newValue}` },
  priority_changed: { icon: Flag, tone: 'bg-orange-100 text-orange-700', text: (a) => `changed priority from ${a.previousValue} to ${a.newValue}` },
  category_changed: { icon: Tags, tone: 'bg-slate-100 text-slate-600', text: (a) => `changed category from ${a.previousValue ?? '—'} to ${a.newValue}` },
  details_updated: { icon: Pencil, tone: 'bg-slate-100 text-slate-600', text: (a) => `updated the ${a.newValue}` },
  comment_added: {
    icon: MessageSquare,
    tone: 'bg-slate-100 text-slate-600',
    text: (a) => (a.isInternal ? 'added an internal note' : 'added a public reply'),
  },
  resolved: { icon: CircleCheck, tone: 'bg-green-100 text-green-700', text: () => 'resolved the ticket' },
  reopened: { icon: RotateCcw, tone: 'bg-amber-100 text-amber-800', text: () => 'reopened the ticket' },
  closed: { icon: XCircle, tone: 'bg-slate-200 text-slate-700', text: () => 'closed the ticket' },
};

/** Chronological activity: created, assigned, status/priority changes, resolution… */
export default function TicketTimeline({ activity = [] }) {
  if (!activity.length) return <EmptyState title="No activity yet" compact />;
  return (
    <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-slate-200">
      {activity.map((entry) => {
        const config = ACTIONS[entry.action] ?? ACTIONS.details_updated;
        const Icon = entry.isInternal ? Lock : config.icon;
        return (
          <li key={entry._id} className="relative flex gap-3">
            <span className={clsx('relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white', entry.isInternal ? 'bg-amber-100 text-amber-800' : config.tone)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 pt-1 text-sm">
              <p className="text-slate-600">
                <span className="font-medium text-navy">{entry.performedBy?.name ?? 'System'}</span> {config.text(entry)}
              </p>
              <time className="text-xs text-slate-400" dateTime={entry.createdAt} title={formatDateTime(entry.createdAt)}>
                {formatRelative(entry.createdAt)} · {formatDateTime(entry.createdAt)}
              </time>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
