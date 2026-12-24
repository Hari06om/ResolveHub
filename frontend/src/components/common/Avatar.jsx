import clsx from 'clsx';
import { initials } from '../../utils/format.js';

const PALETTE = ['bg-blue-100 text-blue-700', 'bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-800', 'bg-rose-100 text-rose-700', 'bg-cyan-100 text-cyan-800'];

const colorFor = (name = '') => PALETTE[[...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTE.length];

export default function Avatar({ name, size = 'md', className }) {
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        { xs: 'size-6 text-[10px]', sm: 'size-8 text-xs', md: 'size-9 text-sm', lg: 'size-12 text-base' }[size],
        colorFor(name),
        className,
      )}
      aria-hidden
    >
      {initials(name) || '?'}
    </span>
  );
}
