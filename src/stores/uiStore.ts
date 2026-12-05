import { create } from 'zustand';
import type { Toast, ToastTone, Task } from '../types';
import { uid } from '../utils/id';

interface TaskModalState {
  open: boolean;
  taskId?: string; // edit existing
  defaultStatus?: Task['status'];
  defaultProjectId?: string;
}

interface RatingPromptState {
  open: boolean;
  memberId?: string;
  taskTitle?: string;
}

interface UIState {
  toasts: Toast[];
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  // Quick nav
  quickNavOpen: boolean;
  setQuickNavOpen: (open: boolean) => void;
  // Global task modal
  taskModal: TaskModalState;
  openTaskModal: (opts?: Partial<Omit<TaskModalState, 'open'>>) => void;
  closeTaskModal: () => void;
  // Rating prompt after completion
  ratingPrompt: RatingPromptState;
  openRatingPrompt: (memberId: string, taskTitle: string) => void;
  closeRatingPrompt: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  toasts: [],
  showToast: (message, tone = 'info') => {
    const id = uid('toast');
    set((s) => ({ toasts: [...s.toasts, { id, tone, message }] }));
    // auto-dismiss
    window.setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  quickNavOpen: false,
  setQuickNavOpen: (open) => set({ quickNavOpen: open }),
  taskModal: { open: false },
  openTaskModal: (opts) => set({ taskModal: { open: true, ...opts } }),
  closeTaskModal: () => set({ taskModal: { open: false } }),
  ratingPrompt: { open: false },
  openRatingPrompt: (memberId, taskTitle) => set({ ratingPrompt: { open: true, memberId, taskTitle } }),
  closeRatingPrompt: () => set({ ratingPrompt: { open: false } }),
}));
