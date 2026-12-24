import clsx from 'clsx';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';

const STYLES = {
  error: { box: 'border-red-200 bg-red-50 text-red-800', icon: CircleAlert, iconClass: 'text-danger' },
  warning: { box: 'border-amber-200 bg-amber-50 text-amber-900', icon: TriangleAlert, iconClass: 'text-warning' },
  success: { box: 'border-green-200 bg-green-50 text-green-800', icon: CircleCheck, iconClass: 'text-success' },
  info: { box: 'border-blue-200 bg-primary-soft text-blue-900', icon: Info, iconClass: 'text-primary' },
};

export default function Alert({ variant = 'info', title, children, className, action }) {
  const style = STYLES[variant];
  const Icon = style.icon;
  return (
    <div className={clsx('flex gap-3 rounded-lg border px-4 py-3 text-sm', style.box, className)} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon className={clsx('mt-0.5 size-4 shrink-0', style.iconClass)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx(title && 'mt-0.5')}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
