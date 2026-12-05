import { useMemo } from 'react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useProjectStore } from '../stores/projectStore';
import { useTaskStore } from '../stores/taskStore';
import { useTeamStore } from '../stores/teamStore';
import { ProjectStatusBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { formatDate } from '../utils/date';
import { FolderKanban, ListTodo, CheckCircle2, Clock } from 'lucide-react';

export function ProjectSummaryPage() {
  const { openMobileNav } = useLayout();
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const members = useTeamStore((s) => s.members);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);

  const totals = useMemo(() => {
    const totalTasks = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const pending = totalTasks - completed;
    return { projects: projects.length, totalTasks, completed, pending };
  }, [projects, tasks]);

  const projectRows = useMemo(() => {
    return projects.map((p) => {
      const pTasks = tasks
        .filter((t) => t.projectId === p.id)
        .sort((a, b) => {
          const order: Record<string, number> = { in_progress: 0, todo: 1, backlog: 2, done: 3 };
          return (order[a.status] ?? 9) - (order[b.status] ?? 9);
        });
      const done = pTasks.filter((t) => t.status === 'done').length;
      return { project: p, tasks: pTasks, done };
    });
  }, [projects, tasks]);

  return (
    <div className="min-h-screen">
      <Header title="Project Summary" subtitle="Summary of all projects and assigned tasks" onMenuOpen={openMobileNav} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-brand-600 dark:text-brand-400">Project Summary</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Mission Master – Work Summary</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This page shows all projects and the tasks assigned under each project, including status, priority, assignee, and due date.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryStat icon={FolderKanban} label="Total Projects" value={totals.projects} />
            <SummaryStat icon={ListTodo} label="Total Tasks" value={totals.totalTasks} />
            <SummaryStat icon={CheckCircle2} label="Completed Tasks" value={totals.completed} />
            <SummaryStat icon={Clock} label="Pending Tasks" value={totals.pending} />
          </div>
        </section>

        {projectRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No projects found.
          </div>
        ) : (
          projectRows.map(({ project, tasks: pTasks, done }) => (
            <section key={project.id} className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
              <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{project.name}</h3>
                      <ProjectStatusBadge status={project.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{project.description || 'No description.'}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>Deadline: <span className="text-slate-700 dark:text-slate-300">{project.deadline ? formatDate(project.deadline) : 'No deadline'}</span></span>
                      <span>Tasks: <span className="text-slate-700 dark:text-slate-300">{pTasks.length}</span></span>
                      <span>Completed: <span className="text-slate-700 dark:text-slate-300">{done}/{pTasks.length}</span></span>
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Progress: {pTasks.length === 0 ? 0 : Math.round((done / pTasks.length) * 100)}%
                  </div>
                </div>
              </div>

              {pTasks.length === 0 ? (
                <div className="px-5 py-8 text-sm text-slate-500 dark:text-slate-400">No tasks assigned to this project.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950/40 text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Task</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold">Priority</th>
                        <th className="px-5 py-3 font-semibold">Assigned To</th>
                        <th className="px-5 py-3 font-semibold">Due Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {pTasks.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3">
                            <p className="font-medium text-slate-800 dark:text-slate-100">{t.title}</p>
                            {t.description && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{t.description}</p>}
                          </td>
                          <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                          <td className="px-5 py-3"><PriorityBadge priority={t.priority} /></td>
                          <td className="px-5 py-3 text-slate-700 dark:text-slate-200">{t.assigneeId ? (memberMap.get(t.assigneeId) || 'Unassigned') : 'Unassigned'}</td>
                          <td className="px-5 py-3 text-slate-700 dark:text-slate-200">{formatDate(t.dueDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))
        )}
      </main>
    </div>
  );
}

function SummaryStat({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <Icon size={16} />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
