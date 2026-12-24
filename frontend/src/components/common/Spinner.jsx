import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';

export default function Spinner({ className, label }) {
  return (
    <>
      <LoaderCircle className={clsx('animate-spin', className ?? 'size-5')} aria-hidden />
      {label && <span className="sr-only">{label}</span>}
    </>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-500" role="status">
      <Spinner className="size-7 text-primary" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
