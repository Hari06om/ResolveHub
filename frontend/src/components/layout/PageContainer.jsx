import clsx from 'clsx';

export default function PageContainer({ children, className, size = 'xl' }) {
  return (
    <div className={clsx('mx-auto w-full px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pb-14', size === 'xl' ? 'max-w-7xl' : 'max-w-4xl', className)}>
      {children}
    </div>
  );
}

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow}
        <h1 className="text-3xl leading-tight font-bold tracking-[-0.02em] text-ink sm:text-[40px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-base text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
