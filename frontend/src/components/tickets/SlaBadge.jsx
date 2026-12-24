import clsx from 'clsx';
import { CircleCheck, Clock, Hourglass, TriangleAlert } from 'lucide-react';
import { useNow } from '../../hooks/useNow.js';
import { formatDateTime, formatDuration } from '../../utils/format.js';

const DUE_SOON_RATIO = 0.25;

/**
 * Live SLA indicator. Running clocks are recomputed from the deadline every
 * 30 seconds; completed clocks show met/missed.
 */
export default function SlaBadge({ clock, createdAt, className, showIcon = true }) {
  const now = useNow();
  if (!clock) return <span className="text-sm text-slate-400">—</span>;

  let state = clock.state;
  let label;
  const deadline = new Date(clock.deadline).getTime();

  if (clock.completedAt) {
    label = state === 'met' ? 'Met' : 'Missed';
  } else {
    const remaining = deadline - now;
    const windowMs = createdAt ? deadline - new Date(createdAt).getTime() : null;
    if (remaining < 0) state = 'breached';
    else if (windowMs && remaining <= windowMs * DUE_SOON_RATIO) state = 'due_soon';
    else state = 'on_track';
    label = remaining < 0 ? `Overdue ${formatDuration(remaining)}` : `${formatDuration(remaining)} left`;
  }

  const styles = {
    breached: { cls: 'bg-red-50 text-red-700 ring-red-600/20', icon: TriangleAlert },
    due_soon: { cls: 'bg-amber-50 text-amber-800 ring-amber-600/25', icon: Hourglass },
    on_track: { cls: 'bg-slate-50 text-slate-700 ring-slate-500/20', icon: Clock },
    met: { cls: 'bg-green-50 text-green-700 ring-green-600/20', icon: CircleCheck },
  }[state];
  const Icon = styles.icon;

  return (
    <span
      title={`Deadline: ${formatDateTime(clock.deadline)}`}
      className={clsx(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums ring-1 ring-inset',
        styles.cls,
        className,
      )}
    >
      {showIcon && <Icon className="size-3.5" aria-hidden />}
      {label}
    </span>
  );
}
