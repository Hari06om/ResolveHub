import clsx from 'clsx';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { getErrorMessage } from '../../utils/errors.js';
import Button from './Button.jsx';

export default function ErrorState({ error, onRetry, title = 'Could not load data', className, compact }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-8' : 'py-14', className)} role="alert">
      <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-danger">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-navy">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}
