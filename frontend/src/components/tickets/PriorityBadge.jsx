import clsx from 'clsx';
import { PRIORITY_DOT, PRIORITY_STYLES } from '../../utils/constants.js';

export default function PriorityBadge({ priority, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        PRIORITY_STYLES[priority],
        className,
      )}
    >
      <span className={clsx('size-1.5 rounded-full', PRIORITY_DOT[priority])} aria-hidden />
      {priority}
      <span className="sr-only"> priority</span>
    </span>
  );
}
