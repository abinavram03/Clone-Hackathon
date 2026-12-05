import { cn } from '../../utils/cn';
import type { TaskPriority, TaskStatus, ProjectStatus } from '../../types';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS, PROJECT_STATUS_LABELS } from '../../types';

export function PriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  const styles: Record<TaskPriority, string> = {
    low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    medium: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    high: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    urgent: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
  };
  const dot: Record<TaskPriority, string> = {
    low: 'bg-slate-400',
    medium: 'bg-blue-500',
    high: 'bg-amber-500',
    urgent: 'bg-rose-500',
  };
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium', styles[priority], className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', dot[priority])} />
      {TASK_PRIORITY_LABELS[priority]}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const styles: Record<TaskStatus, string> = {
    backlog: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    todo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300',
    in_progress: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    done: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium', styles[status])}>
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const styles: Record<ProjectStatus, string> = {
    planning: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    on_hold: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    completed: 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', styles[status])}>
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
