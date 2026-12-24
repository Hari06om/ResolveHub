import clsx from 'clsx';
import { Link } from 'react-router';
import Skeleton from '../common/Skeleton.jsx';

const TONES = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-green-50 text-success',
  warning: 'bg-amber-50 text-warning',
  danger: 'bg-red-50 text-danger',
  neutral: 'bg-slate-100 text-slate-600',
  violet: 'bg-violet-50 text-violet-700',
};

/** Label + metric + optional helper text; optionally links to a filtered list. */
export default function StatCard({ label, value, helper, icon: Icon, tone = 'primary', to, loading, emphasize }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500 sm:text-sm">{label}</p>
        {Icon && (
          <span className={clsx('hidden size-9 shrink-0 items-center justify-center rounded-lg sm:flex', TONES[tone])}>
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-16" />
      ) : (
        <p className={clsx('mt-1 text-2xl font-semibold sm:text-3xl tracking-tight tabular-nums', emphasize && value > 0 ? 'text-danger' : 'text-navy')}>
          {value ?? '—'}
        </p>
      )}
      {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
    </>
  );

  const className = 'card block p-4 transition-shadow sm:p-5';
  if (to) {
    return (
      <Link to={to} className={clsx(className, 'hover:border-slate-300 hover:shadow-md')}>
        {content}
      </Link>
    );
  }
  return <div className={className}>{content}</div>;
}
