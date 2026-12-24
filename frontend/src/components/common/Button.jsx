import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';
import { forwardRef } from 'react';
import { Link } from 'react-router';
import Spinner from './Spinner.jsx';

/** Pill buttons from the reference design: solid black primary, quiet outlined secondary. */
const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover disabled:bg-black/40',
  secondary: 'bg-canvas text-ink ring-1 ring-black/10 ring-inset hover:bg-white disabled:text-black/40',
  ghost: 'text-ink/70 hover:bg-black/5 hover:text-ink disabled:text-black/30',
  danger: 'bg-danger text-white hover:bg-[#9a330a] disabled:bg-danger/50',
  'danger-soft': 'bg-[#fbe4d8] text-[#9a330a] hover:bg-[#f7d3bf]',
  success: 'bg-olive text-white hover:bg-olive-dark disabled:bg-olive/50',
};

const SIZES = {
  xs: 'h-7 px-3 text-xs gap-1.5',
  sm: 'h-9 px-4 text-[13px] gap-1.5',
  md: 'h-10 px-5 text-sm gap-2',
  lg: 'h-[50px] px-7 text-[15px] gap-2',
};

/** Right-hand arrow chip used on call-to-action pills in the reference. */
const CHIP = {
  xs: { pad: 'pr-9', chip: 'size-6 right-0.5', icon: 'size-3' },
  sm: { pad: 'pr-11', chip: 'size-7 right-1', icon: 'size-3.5' },
  md: { pad: 'pr-12', chip: 'size-[30px] right-[5px]', icon: 'size-4' },
  lg: { pad: 'pr-[60px]', chip: 'size-10 right-[5px]', icon: 'size-5' },
};

const base =
  'relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed';

function Arrow({ size }) {
  return (
    <span className={clsx('absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-primary-chip', CHIP[size].chip)} aria-hidden>
      <ArrowRight className={clsx('text-white', CHIP[size].icon)} />
    </span>
  );
}

/** Primary action component. `loading` disables the button to prevent duplicate submissions. */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, arrow = false, className, children, disabled, type = 'button', ...props },
  ref,
) {
  const showArrow = arrow && variant === 'primary' && !loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(base, VARIANTS[variant], SIZES[size], showArrow && CHIP[size].pad, className)}
      {...props}
    >
      {loading ? <Spinner className="size-4" /> : Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
      {IconRight && !loading && <IconRight className="size-4 shrink-0" aria-hidden />}
      {showArrow && <Arrow size={size} />}
    </button>
  );
});

export default Button;

/** A navigation link styled as a button (keeps valid HTML: no <button> inside <a>). */
export function LinkButton({ to, variant = 'primary', size = 'md', icon: Icon, arrow = false, className, children, ...props }) {
  const showArrow = arrow && variant === 'primary';
  return (
    <Link to={to} className={clsx(base, VARIANTS[variant], SIZES[size], showArrow && CHIP[size].pad, className)} {...props}>
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
      {showArrow && <Arrow size={size} />}
    </Link>
  );
}
