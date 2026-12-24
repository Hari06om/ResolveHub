import clsx from 'clsx';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';

const STYLES = {
  error: { box: 'bg-[#fbe4d8] text-[#7c2d0b]', icon: CircleAlert, iconClass: 'text-danger' },
  warning: { box: 'bg-[#fbeccd] text-[#6b3d07]', icon: TriangleAlert, iconClass: 'text-warning' },
  success: { box: 'bg-mint text-olive', icon: CircleCheck, iconClass: 'text-olive' },
  info: { box: 'bg-sand text-ink', icon: Info, iconClass: 'text-ink/70' },
};

export default function Alert({ variant = 'info', title, children, className, action }) {
  const style = STYLES[variant];
  const Icon = style.icon;
  return (
    <div
      className={clsx('flex flex-col gap-3 rounded-panel px-5 py-4 text-sm sm:flex-row sm:items-center', style.box, className)}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <Icon className={clsx('mt-0.5 size-4 shrink-0', style.iconClass)} aria-hidden />
        <div className="min-w-0 flex-1">
          {title && <p className="font-bold">{title}</p>}
          {children && <div className={clsx(title && 'mt-0.5 opacity-80')}>{children}</div>}
        </div>
      </div>
      {action}
    </div>
  );
}
