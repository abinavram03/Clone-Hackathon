import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <label className="block">
        {label && <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:border-slate-700',
            'disabled:cursor-not-allowed disabled:opacity-60',
            error ? 'border-rose-400 focus:ring-rose-500 focus:border-rose-500' : 'border-slate-300 dark:border-slate-700',
            className,
          )}
          {...props}
        />
        {error && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{error}</span>}
        {!error && hint && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
      </label>
    );
  },
);
Input.displayName = 'Input';
