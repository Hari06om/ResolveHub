import clsx from 'clsx';
import { initials } from '../../utils/format.js';

// Reference palette: tan, olive, mint, sage, black.
const PALETTE = ['bg-tan text-white', 'bg-olive text-white', 'bg-mint text-olive', 'bg-sage text-ink', 'bg-ink text-white', 'bg-[#e3c08d] text-ink'];

const colorFor = (name = '') => PALETTE[[...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTE.length];

export default function Avatar({ name, size = 'md', className }) {
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold',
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
