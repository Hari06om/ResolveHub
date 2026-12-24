import clsx from 'clsx';

/** Filled sand card (reference: 30px radius, no border or shadow). `tone` picks another reference surface. */
const TONES = {
  sand: 'bg-sand text-ink',
  cream: 'bg-canvas text-ink ring-1 ring-black/5 ring-inset',
  tan: 'bg-tan text-white',
  olive: 'bg-olive text-white',
  mint: 'bg-mint text-olive',
};

export default function Card({ className, children, as: Tag = 'section', tone = 'sand', ...props }) {
  return (
    <Tag className={clsx('rounded-card', TONES[tone], className)} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, className, icon: Icon }) {
  return (
    <div className={clsx('card-header flex flex-wrap items-start justify-between gap-3 px-6 pt-6 pb-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
            <Icon className="size-4" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-ink/60">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, children }) {
  // Full padding on its own; no top padding when it directly follows a CardHeader.
  return <div className={clsx('p-6 [.card-header+&]:pt-0', className)}>{children}</div>;
}
