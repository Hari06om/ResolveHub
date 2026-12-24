import clsx from 'clsx';
import { STATUS_DOT, STATUS_STYLES } from '../../utils/constants.js';

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        STATUS_STYLES[status] ?? STATUS_STYLES.Closed,
        className,
      )}
    >
      <span className={clsx('size-1.5 rounded-full', STATUS_DOT[status])} aria-hidden />
      {status}
    </span>
  );
}
