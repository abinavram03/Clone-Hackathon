import { cn } from '../../utils/cn';

const colorMap: Record<string, string> = {
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-200',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-200',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-200',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  name,
  color = 'slate',
  size = 'md',
  className,
}: {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizes = { sm: 'h-6 w-6 text-[10px]', md: 'h-8 w-8 text-xs', lg: 'h-10 w-10 text-sm' };
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold shrink-0',
        colorMap[color] || colorMap.slate,
        sizes[size],
        className,
      )}
      aria-label={name}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}
