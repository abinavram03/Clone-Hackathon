import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Task, TaskStatus, TaskPriority } from '../types';
import { uid } from '../utils/id';
import { safeStorage } from '../services/storage';
import { seedTasks } from '../data/seed';
import { logActivity } from './activityStore';
import { TASK_STATUS_LABELS } from '../types';
import { useTeamStore } from './teamStore';

function pointsForPriority(priority: TaskPriority): number {
  switch (priority) {
    case 'urgent': return 20;
    case 'high': return 15;
    case 'medium': return 10;
    case 'low': return 5;
    default: return 10;
  }
}

function awardCompletionPoints(task: Task) {
  if (!task.assigneeId) return;
  const pts = pointsForPriority(task.priority);
  useTeamStore.getState().awardPoints(task.assigneeId, pts);
}

interface TaskHistory {
  past: Task[][];
  future: Task[][];
}

interface TaskState {
  tasks: Task[];
  history: TaskHistory;
  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>) => Task;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  deleteTasksByProject: (projectId: string) => void;
  reassignTasksForMember: (memberId: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const MAX_HISTORY = 50;

function snapshot(state: TaskState): TaskHistory {
  return {
    past: [...state.history.past, state.tasks].slice(-MAX_HISTORY),
    future: [],
  };
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks,
      history: { past: [], future: [] },

      addTask: (data) => {
        const now = new Date().toISOString();
        const task: Task = {
          ...data,
          id: uid('task'),
          createdAt: now,
          updatedAt: now,
          completedAt: data.status === 'done' ? now : null,
        };
        set((s) => ({ tasks: [task, ...s.tasks], history: snapshot(s) }));
        logActivity('task_created', `Created task "${task.title}"`, { taskId: task.id, projectId: task.projectId });
        if (task.status === 'done') {
          logActivity('task_completed', `Completed "${task.title}"`, { taskId: task.id, projectId: task.projectId });
          awardCompletionPoints(task);
        }
        return task;
      },

      updateTask: (id, patch) => {
        const existing = get().tasks.find((t) => t.id === id);
        if (!existing) return;
        const now = new Date().toISOString();
        const next: Task = { ...existing, ...patch, updatedAt: now };
        // handle completion timestamp
        if (patch.status && patch.status !== existing.status) {
          next.completedAt = patch.status === 'done' ? now : null;
        }
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? next : t)),
          history: snapshot(s),
        }));

        if (patch.status && patch.status !== existing.status) {
          logActivity(
            'task_status_changed',
            `Moved "${next.title}" to ${TASK_STATUS_LABELS[next.status]}`,
            { taskId: id, projectId: next.projectId, from: existing.status, to: next.status },
          );
          if (next.status === 'done') {
            logActivity('task_completed', `Completed "${next.title}"`, { taskId: id, projectId: next.projectId });
            awardCompletionPoints(next);
          }
        } else {
          logActivity('task_updated', `Updated task "${next.title}"`, { taskId: id, projectId: next.projectId });
        }
      },

      deleteTask: (id) => {
        const existing = get().tasks.find((t) => t.id === id);
        if (!existing) return;
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          history: snapshot(s),
        }));
        logActivity('task_deleted', `Deleted task "${existing.title}"`, { taskId: id, projectId: existing.projectId });
      },

      moveTask: (id, status) => {
        const existing = get().tasks.find((t) => t.id === id);
        if (!existing || existing.status === status) return;
        const now = new Date().toISOString();
        const next: Task = {
          ...existing,
          status,
          updatedAt: now,
          completedAt: status === 'done' ? now : null,
        };
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? next : t)),
          history: snapshot(s),
        }));
        logActivity('task_status_changed', `Moved "${next.title}" to ${TASK_STATUS_LABELS[status]}`, {
          taskId: id,
          projectId: next.projectId,
          from: existing.status,
          to: status,
        });
        if (status === 'done') {
          logActivity('task_completed', `Completed "${next.title}"`, { taskId: id, projectId: next.projectId });
          awardCompletionPoints(next);
        }
      },

      deleteTasksByProject: (projectId) => {
        const hasAny = get().tasks.some((t) => t.projectId === projectId);
        if (!hasAny) return;
        set((s) => ({
          tasks: s.tasks.filter((t) => t.projectId !== projectId),
          history: snapshot(s),
        }));
      },

      reassignTasksForMember: (memberId) => {
        const hasAny = get().tasks.some((t) => t.assigneeId === memberId);
        if (!hasAny) return;
        set((s) => ({
          tasks: s.tasks.map((t) => (t.assigneeId === memberId ? { ...t, assigneeId: null, updatedAt: new Date().toISOString() } : t)),
          history: snapshot(s),
        }));
      },

      undo: () => {
        const { past, future } = get().history;
        if (past.length === 0) return;
        const previous = past[past.length - 1];
        const newPast = past.slice(0, -1);
        set((s) => ({
          tasks: previous,
          history: { past: newPast, future: [s.tasks, ...future].slice(0, MAX_HISTORY) },
        }));
      },

      redo: () => {
        const { past, future } = get().history;
        if (future.length === 0) return;
        const next = future[0];
        const newFuture = future.slice(1);
        set((s) => ({
          tasks: next,
          history: { past: [...past, s.tasks].slice(-MAX_HISTORY), future: newFuture },
        }));
      },

      canUndo: () => get().history.past.length > 0,
      canRedo: () => get().history.future.length > 0,
    }),
    {
      name: 'flowforge-tasks',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ tasks: s.tasks, history: s.history }),
    },
  ),
);
