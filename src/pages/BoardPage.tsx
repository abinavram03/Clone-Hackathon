import { useMemo, useState } from 'react';
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent, useDroppable } from '@dnd-kit/core';
import { Plus, SlidersHorizontal, X, Search, KanbanSquare } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useTaskStore } from '../stores/taskStore';
import { useProjectStore } from '../stores/projectStore';
import { useTeamStore } from '../stores/teamStore';
import { useUIStore } from '../stores/uiStore';
import { TaskCard } from '../components/tasks/TaskCard';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { cn } from '../utils/cn';
import type { Task, TaskStatus, TaskPriority, TaskFilters } from '../types';
import { TASK_STATUS_LABELS, TASK_STATUSES, TASK_PRIORITIES, TASK_PRIORITY_LABELS } from '../types';

const COLUMNS: { id: TaskStatus; label: string; accent: string; dot: string }[] = [
  { id: 'backlog', label: 'Backlog', accent: 'border-t-slate-400', dot: 'bg-slate-400' },
  { id: 'todo', label: 'To Do', accent: 'border-t-indigo-500', dot: 'bg-indigo-500' },
  { id: 'in_progress', label: 'In Progress', accent: 'border-t-amber-500', dot: 'bg-amber-500' },
  { id: 'done', label: 'Done', accent: 'border-t-emerald-500', dot: 'bg-emerald-500' },
];

const defaultFilters: TaskFilters = {
  query: '',
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
  projectId: 'all',
  sortBy: 'createdAt',
  sortDir: 'desc',
};

const priorityRank: Record<TaskPriority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };

export function BoardPage() {
  const { openMobileNav } = useLayout();
  const tasks = useTaskStore((s) => s.tasks);
  const moveTask = useTaskStore((s) => s.moveTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const projects = useProjectStore((s) => s.projects);
  const members = useTeamStore((s) => s.members);
  const openTaskModal = useUIStore((s) => s.openTaskModal);
  const showToast = useUIStore((s) => s.showToast);

  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const filtered = useMemo(() => {
    let list = [...tasks];
    const q = filters.query.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => {
        const assignee = t.assigneeId ? memberMap.get(t.assigneeId)?.name.toLowerCase() ?? '' : '';
        const project = projectMap.get(t.projectId)?.name.toLowerCase() ?? '';
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          assignee.includes(q) ||
          project.includes(q)
        );
      });
    }
    if (filters.status !== 'all') list = list.filter((t) => t.status === filters.status);
    if (filters.priority !== 'all') list = list.filter((t) => t.priority === filters.priority);
    if (filters.assigneeId !== 'all') list = list.filter((t) => t.assigneeId === filters.assigneeId);
    if (filters.projectId !== 'all') list = list.filter((t) => t.projectId === filters.projectId);

    list.sort((a, b) => {
      let cmp = 0;
      switch (filters.sortBy) {
        case 'dueDate': {
          const ad = a.dueDate ?? '9999-12-31';
          const bd = b.dueDate ?? '9999-12-31';
          cmp = ad.localeCompare(bd);
          break;
        }
        case 'priority':
          cmp = priorityRank[a.priority] - priorityRank[b.priority];
          break;
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'createdAt':
        default:
          cmp = a.createdAt.localeCompare(b.createdAt);
      }
      return filters.sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [tasks, filters, memberMap, projectMap]);

  const visibleColumns = COLUMNS.filter((c) => filters.status === 'all' || c.id === filters.status);

  const activeTask = activeTaskId ? tasks.find((t) => t.id === activeTaskId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const openRatingPrompt = useUIStore((s) => s.openRatingPrompt);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);
    if (!over) return;
    const taskId = String(active.id);
    // over.id is column status
    const overId = String(over.id);
    if (TASK_STATUSES.includes(overId as TaskStatus)) {
      const newStatus = overId as TaskStatus;
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== newStatus) {
        moveTask(taskId, newStatus);
        showToast(`Moved to ${TASK_STATUS_LABELS[newStatus]}.`, 'success');
        if (newStatus === 'done' && task.assigneeId) {
          openRatingPrompt(task.assigneeId, task.title);
        }
      }
    }
  };

  const resetFilters = () => setFilters(defaultFilters);
  const hasActiveFilters =
    filters.query.trim() ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assigneeId !== 'all' ||
    filters.projectId !== 'all' ||
    filters.sortBy !== 'createdAt' ||
    filters.sortDir !== 'desc';

  const set = <K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        title="Board"
        subtitle="Plan, track, and move work forward"
        onMenuOpen={openMobileNav}
        onNewTask={() => openTaskModal()}
        searchValue={filters.query}
        onSearchChange={(v) => set('query', v)}
        searchPlaceholder="Search tasks..."
        searchInputId="global-search"
      />

      <main className="flex-1 px-4 py-5 sm:px-6">
        {/* Filters bar */}
        <div className="mb-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant={showFilters ? 'primary' : 'secondary'} size="sm" onClick={() => setShowFilters((v) => !v)}>
                <SlidersHorizontal size={15} />
                Filters
                {hasActiveFilters && <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1 text-[10px]">on</span>}
              </Button>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={resetFilters} className="text-slate-500">
                  <X size={14} />
                  Clear all
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span>{filtered.length} task{filtered.length === 1 ? '' : 's'}</span>
            </div>
          </div>

          {/* Mobile search */}
          <div className="relative md:hidden">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={filters.query}
              onChange={(e) => set('query', e.target.value)}
              placeholder="Search tasks..."
              className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {showFilters && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Status</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.status} onChange={(e) => set('status', e.target.value as any)}>
                    <option value="all">All statuses</option>
                    {TASK_STATUSES.map((s) => <option key={s} value={s}>{TASK_STATUS_LABELS[s]}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Priority</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.priority} onChange={(e) => set('priority', e.target.value as any)}>
                    <option value="all">All priorities</option>
                    {TASK_PRIORITIES.map((p) => <option key={p} value={p}>{TASK_PRIORITY_LABELS[p]}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Assignee</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.assigneeId} onChange={(e) => set('assigneeId', e.target.value)}>
                    <option value="all">All assignees</option>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Project</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.projectId} onChange={(e) => set('projectId', e.target.value)}>
                    <option value="all">All projects</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Sort by</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.sortBy} onChange={(e) => set('sortBy', e.target.value as any)}>
                    <option value="createdAt">Created date</option>
                    <option value="dueDate">Due date</option>
                    <option value="priority">Priority</option>
                    <option value="title">Title</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Order</span>
                  <select className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={filters.sortDir} onChange={(e) => set('sortDir', e.target.value as any)}>
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            icon={KanbanSquare}
            title="No tasks yet"
            description="Create your first task to start building your workflow."
            actionLabel="Create task"
            onAction={() => openTaskModal()}
          />
        ) : (
          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {visibleColumns.map((col) => (
                <BoardColumn
                  key={col.id}
                  column={col}
                  tasks={filtered.filter((t) => t.status === col.id)}
                  projectMap={projectMap}
                  memberMap={memberMap}
                  onAdd={() => openTaskModal({ defaultStatus: col.id })}
                  onEdit={(task) => openTaskModal({ taskId: task.id })}
                  onDelete={(task) => setDeleteId(task.id)}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTask ? (
                <div className="w-[300px] rounded-lg border border-brand-300 bg-white p-3 shadow-xl dark:border-brand-700 dark:bg-slate-900 opacity-95">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{activeTask.title}</p>
                  <p className="mt-1 text-xs text-slate-500">Drop into a column to move</p>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteTask(deleteId);
            showToast('Task deleted.', 'success');
            setDeleteId(null);
          }
        }}
        title="Delete task"
        message="This task will be permanently removed. You can undo this action with Ctrl+Z."
        confirmLabel="Delete task"
      />
    </div>
  );
}

function BoardColumn({
  column,
  tasks,
  projectMap,
  memberMap,
  onAdd,
  onEdit,
  onDelete,
}: {
  column: { id: TaskStatus; label: string; accent: string; dot: string };
  tasks: Task[];
  projectMap: Map<string, any>;
  memberMap: Map<string, any>;
  onAdd: () => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: column.id });

  return (
    <section className="flex w-[300px] min-w-[300px] flex-col sm:w-[320px] sm:min-w-[320px]">
      <div className={cn('rounded-t-xl border border-b-0 border-slate-200 bg-slate-100/80 px-3 py-3 border-t-2 dark:border-slate-800 dark:bg-slate-900/60', column.accent)}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full', column.dot)} />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{column.label}</h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              {tasks.length}
            </span>
          </div>
          <button
            onClick={onAdd}
            className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={`Add task to ${column.label}`}
            title="Add task"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'min-h-[420px] flex-1 space-y-3 rounded-b-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40 transition-colors',
          isOver && 'bg-brand-50/70 ring-2 ring-inset ring-brand-300 dark:bg-brand-950/20 dark:ring-brand-700',
        )}
      >
        {tasks.length === 0 ? (
          <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
            <p className="text-xs text-slate-400 dark:text-slate-500">Drop tasks here</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              project={projectMap.get(task.projectId)}
              assignee={task.assigneeId ? memberMap.get(task.assigneeId) : undefined}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
        <button
          onClick={onAdd}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:border-slate-400 hover:bg-white hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          <Plus size={14} />
          Add task
        </button>
      </div>
    </section>
  );
}
