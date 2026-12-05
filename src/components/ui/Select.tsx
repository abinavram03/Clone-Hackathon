import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, Props>(
  ({ className, label, error, id, children, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <label className="block">
        {label && <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700',
            error ? 'border-rose-400' : 'border-slate-300 dark:border-slate-700',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{error}</span>}
      </label>
    );
  },
);
Select.displayName = 'Select';
