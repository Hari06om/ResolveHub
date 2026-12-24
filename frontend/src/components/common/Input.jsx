import clsx from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(function Input({ className, invalid, icon: Icon, ...props }, ref) {
  if (Icon) {
    return (
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input ref={ref} className={clsx('input-base pl-9', invalid && 'input-error', className)} {...props} />
      </div>
    );
  }
  return <input ref={ref} className={clsx('input-base', invalid && 'input-error', className)} {...props} />;
});

export default Input;
