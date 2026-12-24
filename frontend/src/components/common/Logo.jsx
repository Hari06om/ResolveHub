import clsx from 'clsx';

/** Wordmark in the reference style: Satoshi bold, 24px, tight tracking. */
export default function Logo({ className, light = false, compact = false }) {
  return (
    <span className={clsx('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="10" fill={light ? '#FFF8ED' : '#000'} />
        <path d="M10 9h7.2c3.3 0 5.3 1.8 5.3 4.6 0 2.1-1.2 3.6-3.1 4.2L23 23h-3.6l-3.1-4.8H13.2V23H10V9Zm3.2 2.7v3.9h3.8c1.4 0 2.2-.7 2.2-1.9s-.8-2-2.2-2h-3.8Z" fill={light ? '#000' : '#FFF8ED'} />
      </svg>
      {!compact && <span className={clsx('text-2xl leading-none font-bold tracking-[-0.02em]', light ? 'text-white' : 'text-ink')}>ResolveHub</span>}
    </span>
  );
}
