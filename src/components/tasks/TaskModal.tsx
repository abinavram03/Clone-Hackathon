import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { useTaskStore } from '../../stores/taskStore';
import { useProjectStore } from '../../stores/projectStore';
import { useTeamStore } from '../../stores/teamStore';
import { useUIStore } from '../../stores/uiStore';
import type { TaskPriority, TaskStatus } from '../../types';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS, TASK_PRIORITIES, TASK_STATUSES } from '../../types';

interface FormState {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  projectId: string;
  dueDate: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  taskId?: string;
  defaultStatus?: TaskStatus;
  defaultProjectId?: string;
}

export function TaskModal({ open, onClose, taskId, defaultStatus, defaultProjectId }: Props) {
  const tasks = useTaskStore((s) => s.tasks);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const projects = useProjectStore((s) => s.projects);
  const members = useTeamStore((s) => s.members);
  const showToast = useUIStore((s) => s.showToast);
  const openRatingPrompt = useUIStore((s) => s.openRatingPrompt);

  const existing = useMemo(() => tasks.find((t) => t.id === taskId), [tasks, taskId]);
  const isEdit = !!existing;

  const initial = (): FormState => ({
    title: existing?.title ?? '',
    description: existing?.description ?? '',
    status: existing?.status ?? defaultStatus ?? 'todo',
    priority: existing?.priority ?? 'medium',
    assigneeId: existing?.assigneeId ?? '',
    projectId: existing?.projectId ?? defaultProjectId ?? projects[0]?.id ?? '',
    dueDate: existing?.dueDate ?? '',
  });

  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial());
      setErrors({});
      setTouched(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, taskId, existing?.updatedAt]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    else if (form.title.trim().length > 120) next.title = 'Title must be 120 characters or less.';
    if (!form.projectId) next.projectId = 'Select a project.';
    if (form.dueDate) {
      const d = new Date(form.dueDate + 'T00:00:00');
      if (Number.isNaN(d.getTime())) next.dueDate = 'Enter a valid date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      assigneeId: form.assigneeId || null,
      projectId: form.projectId,
      dueDate: form.dueDate || null,
    };

    if (isEdit && existing) {
      updateTask(existing.id, payload);
      showToast('Task updated.', 'success');
      if (payload.status === 'done' && existing.status !== 'done' && payload.assigneeId) {
        openRatingPrompt(payload.assigneeId, payload.title);
      }
    } else {
      addTask(payload);
      showToast('Task created.', 'success');
      if (payload.status === 'done' && payload.assigneeId) {
        openRatingPrompt(payload.assigneeId, payload.title);
      }
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'Create new task'}
      description={isEdit ? 'Update task details and keep work moving.' : 'Add a task to your board and assign it to your team.'}
      width="lg"
    >
      {projects.length === 0 && !isEdit ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          You need at least one project before creating tasks. Create a project first.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task title *"
            name="title"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Design onboarding flow"
            error={touched ? errors.title : undefined}
            autoFocus
          />

          <Textarea
            label="Description"
            name="description"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Add context, goals, or acceptance criteria..."
            rows={4}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Status" name="status" value={form.status} onChange={(e) => set('status', e.target.value as TaskStatus)}>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{TASK_STATUS_LABELS[s]}</option>
              ))}
            </Select>

            <Select label="Priority" name="priority" value={form.priority} onChange={(e) => set('priority', e.target.value as TaskPriority)}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>{TASK_PRIORITY_LABELS[p]}</option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Project *"
              name="projectId"
              value={form.projectId}
              onChange={(e) => set('projectId', e.target.value)}
              error={touched ? errors.projectId : undefined}
            >
              <option value="">Select a project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>

            <Select
              label="Assignee"
              name="assigneeId"
              value={form.assigneeId}
              onChange={(e) => set('assigneeId', e.target.value)}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </div>

          <div className="max-w-xs">
            <Input
              label="Due date"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={(e) => set('dueDate', e.target.value)}
              error={touched ? errors.dueDate : undefined}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary">{isEdit ? 'Save changes' : 'Create task'}</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
