import clsx from 'clsx';
import { forwardRef } from 'react';
import { Link } from 'react-router';
import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary: 'bg-primary text-white shadow-xs hover:bg-primary-hover disabled:bg-primary/60',
  secondary: 'bg-white text-slate-700 border border-slate-300 shadow-xs hover:bg-slate-50 hover:text-slate-900 disabled:text-slate-400',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:text-slate-400',
  danger: 'bg-danger text-white shadow-xs hover:bg-red-700 disabled:bg-danger/60',
  'danger-soft': 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
  success: 'bg-success text-white shadow-xs hover:bg-green-800 disabled:bg-success/60',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-8 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-base gap-2 rounded-lg',
};

/** Primary action component. `loading` disables the button to prevent duplicate submissions. */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className, children, disabled, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner className="size-4" /> : Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
      {IconRight && !loading && <IconRight className="size-4 shrink-0" aria-hidden />}
    </button>
  );
});

export default Button;

/** A navigation link styled as a button (keeps valid HTML: no <button> inside <a>). */
export function LinkButton({ to, variant = 'primary', size = 'md', icon: Icon, className, children, ...props }) {
  return (
    <Link
      to={to}
      className={clsx('inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors', VARIANTS[variant], SIZES[size], className)}
      {...props}
    >
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </Link>
  );
}
