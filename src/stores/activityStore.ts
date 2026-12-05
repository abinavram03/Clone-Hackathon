import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Activity, ActivityType } from '../types';
import { uid } from '../utils/id';
import { safeStorage } from '../services/storage';
import { seedActivities } from '../data/seed';

interface ActivityState {
  activities: Activity[];
  log: (type: ActivityType, message: string, meta?: Activity['meta']) => void;
  clear: () => void;
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set) => ({
      activities: seedActivities,
      log: (type, message, meta) =>
        set((state) => ({
          activities: [
            {
              id: uid('act'),
              type,
              message,
              meta,
              createdAt: new Date().toISOString(),
            },
            ...state.activities,
          ].slice(0, 200), // cap history
        })),
      clear: () => set({ activities: [] }),
    }),
    {
      name: 'flowforge-activities',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ activities: s.activities }),
    },
  ),
);

export function logActivity(type: ActivityType, message: string, meta?: Activity['meta']) {
  useActivityStore.getState().log(type, message, meta);
}
