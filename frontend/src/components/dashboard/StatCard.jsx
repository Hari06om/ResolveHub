import clsx from 'clsx';
import { Link } from 'react-router';
import Skeleton from '../common/Skeleton.jsx';

/**
 * Reference stat cards: a filled tone surface, a large Instrument Serif figure
 * and a muted label. Tones map to the reference palette.
 */
const TONES = {
  sand: { card: 'bg-sand text-ink', muted: 'text-ink/60', icon: 'bg-canvas text-ink' },
  tan: { card: 'bg-tan text-white', muted: 'text-white/75', icon: 'bg-white/20 text-white' },
  olive: { card: 'bg-olive text-white', muted: 'text-white/70', icon: 'bg-white/15 text-white' },
  mint: { card: 'bg-mint text-olive', muted: 'text-olive/75', icon: 'bg-olive/10 text-olive' },
  ink: { card: 'bg-ink text-white', muted: 'text-white/60', icon: 'bg-white/10 text-white' },
};

// Older tone names used by pages, mapped onto the reference palette.
const ALIASES = { primary: 'sand', neutral: 'sand', success: 'mint', warning: 'tan', danger: 'sand', violet: 'olive' };

/** Label + metric + optional helper text; optionally links to a filtered list. */
export default function StatCard({ label, value, helper, icon: Icon, tone = 'sand', to, loading, emphasize }) {
  const t = TONES[ALIASES[tone] ?? tone] ?? TONES.sand;
  const alarming = emphasize && Number(value) > 0;

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className={clsx('text-[13px] font-medium sm:text-sm', t.muted)}>{label}</p>
        {Icon && (
          <span className={clsx('hidden size-9 shrink-0 items-center justify-center rounded-full sm:flex', alarming ? 'bg-[#fbe4d8] text-danger' : t.icon)}>
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-12 w-20" />
      ) : (
        <p className={clsx('mt-2 font-serif text-5xl leading-none tabular-nums sm:text-6xl', alarming && 'text-danger')}>{value ?? '—'}</p>
      )}
      {helper && <p className={clsx('mt-3 text-xs', t.muted)}>{helper}</p>}
    </>
  );

  const className = clsx('block rounded-card p-5 transition-transform sm:p-6', t.card);
  if (to) {
    return (
      <Link to={to} className={clsx(className, 'hover:-translate-y-0.5')}>
        {content}
      </Link>
    );
  }
  return <div className={className}>{content}</div>;
}
