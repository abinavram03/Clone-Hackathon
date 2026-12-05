import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, KanbanSquare, Users, Activity, Settings, Search, Trophy, BookOpen } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useProjectStore } from '../../stores/projectStore';
import { useTaskStore } from '../../stores/taskStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

const pages = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, keywords: 'home overview stats' },
  { label: 'Projects', to: '/projects', icon: FolderKanban, keywords: 'projects' },
  { label: 'Board', to: '/board', icon: KanbanSquare, keywords: 'kanban tasks board' },
  { label: 'Team', to: '/team', icon: Users, keywords: 'members people' },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy, keywords: 'rank rating points score leaderboard' },
  { label: 'Activity', to: '/activity', icon: Activity, keywords: 'history log' },
  { label: 'Project Summary', to: '/summary', icon: BookOpen, keywords: 'summary about how it works tech stack details' },
  { label: 'Settings', to: '/settings', icon: Settings, keywords: 'preferences theme profile' },
];

export function QuickNav() {
  const open = useUIStore((s) => s.quickNavOpen);
  const setOpen = useUIStore((s) => s.setQuickNavOpen);
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const openTaskModal = useUIStore((s) => s.openTaskModal);
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  useEffect(() => {
    if (open) setQ('');
  }, [open]);

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const pageItems = pages
      .filter((p) => !query || p.label.toLowerCase().includes(query) || p.keywords.includes(query))
      .map((p) => ({ kind: 'page' as const, id: p.to, label: p.label, sub: `Go to ${p.label}`, icon: p.icon, action: () => navigate(p.to) }));

    const projectItems = projects
      .filter((p) => !query || p.name.toLowerCase().includes(query))
      .slice(0, 5)
      .map((p) => ({ kind: 'project' as const, id: p.id, label: p.name, sub: 'Project', icon: FolderKanban, action: () => navigate(`/projects?focus=${p.id}`) }));

    const taskItems = tasks
      .filter((t) => !query || t.title.toLowerCase().includes(query))
      .slice(0, 5)
      .map((t) => ({ kind: 'task' as const, id: t.id, label: t.title, sub: 'Open task', icon: KanbanSquare, action: () => openTaskModal({ taskId: t.id }) }));

    return [...pageItems, ...projectItems, ...(query ? taskItems : [])];
  }, [q, projects, tasks, navigate, openTaskModal]);

  const onPick = (action: () => void) => {
    action();
    setOpen(false);
  };

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Quick navigation" description="Jump to a page, project, or task." width="md">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type to search..."
          className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>
      <div className="mt-3 max-h-80 overflow-y-auto">
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-slate-500 dark:text-slate-400">No results found.</p>
        ) : (
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={`${item.kind}-${item.id}`}>
                  <button
                    onClick={() => onPick(item.action)}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Icon size={16} className="shrink-0 text-slate-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.label}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wide text-slate-400">{item.kind}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}
