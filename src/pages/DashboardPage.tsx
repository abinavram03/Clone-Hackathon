import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useProjectStore } from '../stores/projectStore';
import { useTaskStore } from '../stores/taskStore';
import { useActivityStore } from '../stores/activityStore';
import { useTeamStore } from '../stores/teamStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import { useUIStore } from '../stores/uiStore';
import { formatDate, formatRelative, isOverdue, isDueSoon, daysUntil } from '../utils/date';
import { cn } from '../utils/cn';
import { PriorityBadge, ProjectStatusBadge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';

export function DashboardPage() {
  const { openMobileNav } = useLayout();
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const activities = useActivityStore((s) => s.activities);
  const members = useTeamStore((s) => s.members);
  const userName = usePreferencesStore((s) => s.preferences.name);
  const openTaskModal = useUIStore((s) => s.openTaskModal);

  const stats = useMemo(() => {
    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const pending = tasks.filter((t) => t.status !== 'done').length;
    const overdue = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
    return { totalProjects, totalTasks, completed, pending, overdue };
  }, [projects, tasks]);

  const projectProgress = useMemo(() => {
    return projects.map((p) => {
      const pTasks = tasks.filter((t) => t.projectId === p.id);
      const done = pTasks.filter((t) => t.status === 'done').length;
      const total = pTasks.length;
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      return { project: p, done, total, pct };
    }).sort((a, b) => {
      // active first, then by pct desc
      const statusOrder: Record<string, number> = { active: 0, planning: 1, on_hold: 2, completed: 3 };
      const sa = statusOrder[a.project.status] ?? 9;
      const sb = statusOrder[b.project.status] ?? 9;
      if (sa !== sb) return sa - sb;
      return b.pct - a.pct;
    });
  }, [projects, tasks]);

  const upcoming = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'done' && t.dueDate)
      .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
      .slice(0, 6);
  }, [tasks]);

  const recent = activities.slice(0, 8);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return (
    <div className="min-h-screen">
      <Header
        title="Dashboard"
        subtitle="Your workspace overview"
        onMenuOpen={openMobileNav}
        onNewTask={() => openTaskModal()}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-brand-600 dark:text-brand-400">Welcome back</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {greeting}, {userName.split(' ')[0]}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Here's what's happening across your projects today.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Projects" value={stats.totalProjects} icon={FolderKanban} tone="brand" onClick={() => navigate('/projects')} />
          <StatCard label="Total tasks" value={stats.totalTasks} icon={ListTodo} tone="slate" onClick={() => navigate('/board')} />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} tone="green" />
          <StatCard label="Pending" value={stats.pending} icon={Clock} tone="amber" />
          <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tone="rose" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Project progress */}
          <section className="xl:col-span-2 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Project progress</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Track how work is moving across projects.</p>
              </div>
              <button onClick={() => navigate('/projects')} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
                View all <ArrowRight size={14} />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {projectProgress.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={FolderKanban}
                    title="No projects yet"
                    description="Create a project to start tracking progress."
                    actionLabel="Create project"
                    onAction={() => navigate('/projects?new=1')}
                  />
                </div>
              ) : (
                projectProgress.map(({ project, done, total, pct }) => (
                  <div key={project.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={cn('h-2 w-2 rounded-full', projectColor(project.color))} />
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{project.name}</p>
                          <ProjectStatusBadge status={project.status} />
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {done} of {total} task{total === 1 ? '' : 's'} complete
                          {project.deadline && <span className="ml-2">· Due {formatDate(project.deadline)}</span>}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">{pct}%</span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={cn('h-full rounded-full transition-all', projectBarColor(project.color))}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Upcoming deadlines */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Upcoming deadlines</h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Tasks due soonest.</p>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcoming.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Calendar className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No upcoming deadlines</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tasks with due dates will appear here.</p>
                </div>
              ) : (
                upcoming.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  const soon = isDueSoon(task.dueDate, task.status);
                  const member = task.assigneeId ? memberMap.get(task.assigneeId) : null;
                  const project = projectMap.get(task.projectId);
                  const days = task.dueDate ? daysUntil(task.dueDate) : null;
                  return (
                    <button
                      key={task.id}
                      onClick={() => openTaskModal({ taskId: task.id })}
                      className="flex w-full items-start gap-3 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <div className={cn('mt-0.5 h-2 w-2 shrink-0 rounded-full', overdue ? 'bg-rose-500' : soon ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600')} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{task.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {project?.name || 'No project'}
                          {member ? ` · ${member.name}` : ''}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={cn('text-xs font-medium', overdue ? 'text-rose-600 dark:text-rose-400' : soon ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400')}>
                          {formatDate(task.dueDate)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                          {days === null ? '' : overdue ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d left`}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Recent activity */}
        <section className="mt-6 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent activity</h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Latest updates from your workspace.</p>
            </div>
            <button onClick={() => navigate('/activity')} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recent.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">No activity yet.</div>
            ) : (
              recent.map((a) => (
                <div key={a.id} className="flex items-start gap-3 px-5 py-3">
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', activityDot(a.type))} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700 dark:text-slate-200">{a.message}</p>
                    <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{formatRelative(a.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  onClick,
}: {
  label: string;
  value: number;
  icon: any;
  tone: 'brand' | 'slate' | 'green' | 'amber' | 'rose';
  onClick?: () => void;
}) {
  const toneMap: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
  };
  const Wrapper: any = onClick ? 'button' : 'div';
  return (
    <Wrapper
      onClick={onClick}
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-4 text-left dark:border-slate-800 dark:bg-slate-900',
        onClick && 'hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700 transition-all',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', toneMap[tone])}>
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{value}</p>
    </Wrapper>
  );
}

function projectColor(color: string): string {
  const map: Record<string, string> = {
    indigo: 'bg-indigo-500',
    sky: 'bg-sky-500',
    violet: 'bg-violet-500',
    emerald: 'bg-emerald-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
  };
  return map[color] || 'bg-brand-500';
}
function projectBarColor(color: string): string {
  const map: Record<string, string> = {
    indigo: 'bg-indigo-500',
    sky: 'bg-sky-500',
    violet: 'bg-violet-500',
    emerald: 'bg-emerald-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
  };
  return map[color] || 'bg-brand-500';
}

function activityDot(type: string): string {
  switch (type) {
    case 'task_completed':
      return 'bg-emerald-500';
    case 'task_created':
    case 'project_created':
      return 'bg-brand-500';
    case 'task_deleted':
    case 'project_deleted':
      return 'bg-rose-500';
    case 'task_status_changed':
      return 'bg-amber-500';
    default:
      return 'bg-slate-400';
  }
}
