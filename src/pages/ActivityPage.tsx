import { useMemo, useState } from 'react';
import { Activity as ActivityIcon, Filter } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useActivityStore } from '../stores/activityStore';
import { formatDate, formatRelative } from '../utils/date';
import { cn } from '../utils/cn';
import { EmptyState } from '../components/ui/EmptyState';
import type { ActivityType } from '../types';

const typeLabels: Record<ActivityType | 'all', string> = {
  all: 'All activity',
  task_created: 'Task created',
  task_updated: 'Task updated',
  task_deleted: 'Task deleted',
  task_status_changed: 'Status changed',
  task_completed: 'Task completed',
  project_created: 'Project created',
  project_updated: 'Project updated',
  project_deleted: 'Project deleted',
};

function dot(type: string): string {
  switch (type) {
    case 'task_completed': return 'bg-emerald-500';
    case 'task_created':
    case 'project_created': return 'bg-brand-500';
    case 'task_deleted':
    case 'project_deleted': return 'bg-rose-500';
    case 'task_status_changed': return 'bg-amber-500';
    case 'task_updated':
    case 'project_updated': return 'bg-sky-500';
    default: return 'bg-slate-400';
  }
}

export function ActivityPage() {
  const { openMobileNav } = useLayout();
  const activities = useActivityStore((s) => s.activities);
  const [filter, setFilter] = useState<ActivityType | 'all'>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return activities;
    return activities.filter((a) => a.type === filter);
  }, [activities, filter]);

  // Group by date label
  const groups = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const a of filtered) {
      const key = formatDate(a.createdAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="min-h-screen">
      <Header title="Activity" subtitle="A history of changes in your workspace" onMenuOpen={openMobileNav} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400">Track task and project updates in chronological order.</p>
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ActivityIcon} title="No activity yet" description="Actions like creating tasks and projects will show up here." />
        ) : (
          <div className="space-y-6">
            {groups.map(([date, items]) => (
              <section key={date}>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{date}</h2>
                <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((a) => (
                      <li key={a.id} className="flex items-start gap-4 px-5 py-4">
                        <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', dot(a.type))} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-sm text-slate-800 dark:text-slate-100">{a.message}</p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{typeLabels[a.type]}</p>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500" title={new Date(a.createdAt).toLocaleString()}>
                              {formatRelative(a.createdAt)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
