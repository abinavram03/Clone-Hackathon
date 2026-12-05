import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FolderKanban, Pencil, Trash2, Calendar, Search } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useProjectStore } from '../stores/projectStore';
import { useTaskStore } from '../stores/taskStore';
import { useUIStore } from '../stores/uiStore';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ProjectStatusBadge } from '../components/ui/Badge';
import { formatDate } from '../utils/date';
import { cn } from '../utils/cn';
import type { Project, ProjectStatus } from '../types';
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS } from '../types';

const PROJECT_COLORS = [
  { value: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
  { value: 'sky', label: 'Sky', class: 'bg-sky-500' },
  { value: 'violet', label: 'Violet', class: 'bg-violet-500' },
  { value: 'emerald', label: 'Emerald', class: 'bg-emerald-500' },
  { value: 'rose', label: 'Rose', class: 'bg-rose-500' },
  { value: 'amber', label: 'Amber', class: 'bg-amber-500' },
];

interface FormState {
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string;
  color: string;
}

export function ProjectsPage() {
  const { openMobileNav } = useLayout();
  const projects = useProjectStore((s) => s.projects);
  const addProject = useProjectStore((s) => s.addProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const tasks = useTaskStore((s) => s.tasks);
  const deleteTasksByProject = useTaskStore((s) => s.deleteTasksByProject);
  const showToast = useUIStore((s) => s.showToast);

  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', description: '', status: 'planning', deadline: '', color: 'indigo' });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate();
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }, [projects, query]);

  const statsFor = (projectId: string) => {
    const pTasks = tasks.filter((t) => t.projectId === projectId);
    const done = pTasks.filter((t) => t.status === 'done').length;
    const total = pTasks.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { done, total, pct };
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', status: 'planning', deadline: '', color: 'indigo' });
    setErrors({});
    setTouched(false);
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description, status: p.status, deadline: p.deadline ?? '', color: p.color });
    setErrors({});
    setTouched(false);
    setModalOpen(true);
  };

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Project name is required.';
    else if (form.name.trim().length > 80) next.name = 'Name must be 80 characters or less.';
    if (form.deadline) {
      const d = new Date(form.deadline + 'T00:00:00');
      if (Number.isNaN(d.getTime())) next.deadline = 'Enter a valid date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validate()) return;
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      deadline: form.deadline || null,
      color: form.color,
    };
    if (editing) {
      updateProject(editing.id, payload);
      showToast('Project updated.', 'success');
    } else {
      addProject(payload);
      showToast('Project created.', 'success');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!confirmId) return;
    const p = projects.find((x) => x.id === confirmId);
    deleteTasksByProject(confirmId);
    deleteProject(confirmId);
    showToast(`Project "${p?.name ?? 'Project'}" deleted.`, 'success');
    setConfirmId(null);
  };

  return (
    <div className="min-h-screen">
      <Header
        title="Projects"
        subtitle="Plan and track your initiatives"
        onMenuOpen={openMobileNav}
        onNewTask={() => useUIStore.getState().openTaskModal()}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search projects..."
      />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {projects.length} project{projects.length === 1 ? '' : 's'} in your workspace
            </p>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} />
            New project
          </Button>
        </div>

        {/* Mobile search */}
        <div className="relative mb-4 md:hidden">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title={projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            description={projects.length === 0 ? 'Create your first project to organize tasks and track progress.' : 'Try a different search term.'}
            actionLabel={projects.length === 0 ? 'Create project' : undefined}
            onAction={projects.length === 0 ? openCreate : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const { done, total, pct } = statsFor(p.id);
              const color = PROJECT_COLORS.find((c) => c.value === p.color)?.class || 'bg-brand-500';
              return (
                <article key={p.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-soft transition-shadow hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={cn('mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full', color)} />
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{p.name}</h3>
                        <div className="mt-1"><ProjectStatusBadge status={p.status} /></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setConfirmId(p.id)}
                        className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2.5rem]">
                    {p.description || 'No description.'}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{done}/{total} tasks complete</span>
                      <span className="font-medium text-slate-700 dark:text-slate-200">{pct}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className={cn('h-full rounded-full', color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={13} />
                      {p.deadline ? `Due ${formatDate(p.deadline)}` : 'No deadline'}
                    </span>
                    <span className="capitalize">{p.status.replace('_', ' ')}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit project' : 'Create project'}
        description={editing ? 'Update project details.' : 'Add a new project to your workspace.'}
      >
        <form onSubmit={submit} className="space-y-4">
          <Input label="Project name *" name="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Website Redesign" error={touched ? errors.name : undefined} autoFocus />
          <Textarea label="Description" name="description" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What is this project about?" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Status" value={form.status} onChange={(e) => set('status', e.target.value as ProjectStatus)}>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_LABELS[s]}</option>)}
            </Select>
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} error={touched ? errors.deadline : undefined} />
          </div>
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Color</span>
            <div className="flex flex-wrap gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => set('color', c.value)}
                  className={cn(
                    'h-8 w-8 rounded-full border-2 transition-transform hover:scale-105',
                    c.class,
                    form.color === c.value ? 'border-slate-900 dark:border-white scale-105' : 'border-transparent',
                  )}
                  aria-label={c.label}
                  title={c.label}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editing ? 'Save changes' : 'Create project'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={confirmDelete}
        title="Delete project"
        message="This will permanently delete the project and its tasks. This action cannot be undone."
        confirmLabel="Delete project"
      />
    </div>
  );
}
