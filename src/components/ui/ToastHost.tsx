import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

export function ToastHost() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertCircle : Info;
        const toneClass =
          t.tone === 'success'
            ? 'border-emerald-200 text-emerald-800 dark:border-emerald-900 dark:text-emerald-200'
            : t.tone === 'error'
            ? 'border-rose-200 text-rose-800 dark:border-rose-900 dark:text-rose-200'
            : 'border-slate-200 text-slate-800 dark:border-slate-700 dark:text-slate-200';
        const iconClass =
          t.tone === 'success' ? 'text-emerald-500' : t.tone === 'error' ? 'text-rose-500' : 'text-brand-500';
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-lg border bg-white px-4 py-3 shadow-lg dark:bg-slate-900',
              toneClass,
            )}
            role="status"
            aria-live="polite"
          >
            <Icon size={18} className={cn('mt-0.5 shrink-0', iconClass)} />
            <p className="flex-1 text-sm">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              className="rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
