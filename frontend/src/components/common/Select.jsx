import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { forwardRef } from 'react';

/** Native select (accessible on every device) with consistent styling. */
const Select = forwardRef(function Select({ className, invalid, options = [], placeholder, children, size = 'md', ...props }, ref) {
  return (
    <div className={clsx('relative', className)}>
      <select
        ref={ref}
        className={clsx(
          'input-base appearance-none pr-9',
          size === 'sm' && 'min-h-9 py-1.5 text-[13px]',
          invalid && 'input-error',
        )}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) =>
          typeof option === 'string' ? (
            <option key={option} value={option}>
              {option}
            </option>
          ) : (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ),
        )}
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink/50" aria-hidden />
    </div>
  );
});

export default Select;
