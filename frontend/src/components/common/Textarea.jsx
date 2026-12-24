import clsx from 'clsx';
import { forwardRef } from 'react';

const Textarea = forwardRef(function Textarea({ className, invalid, rows = 4, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={clsx('input-base resize-y rounded-[20px] leading-relaxed', invalid && 'input-error', className)} {...props} />;
});

export default Textarea;
