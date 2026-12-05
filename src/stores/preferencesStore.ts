import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { UserPreferences } from '../types';
import { safeStorage } from '../services/storage';
import { defaultPreferences } from '../data/seed';

interface PreferencesState {
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateNotifications: (patch: Partial<UserPreferences['notifications']>) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      preferences: defaultPreferences,
      updatePreferences: (patch) =>
        set((s) => ({ preferences: { ...s.preferences, ...patch } })),
      updateNotifications: (patch) =>
        set((s) => ({
          preferences: {
            ...s.preferences,
            notifications: { ...s.preferences.notifications, ...patch },
          },
        })),
      toggleTheme: () =>
        set((s) => ({
          preferences: {
            ...s.preferences,
            theme: s.preferences.theme === 'dark' ? 'light' : 'dark',
          },
        })),
      setTheme: (theme) => set((s) => ({ preferences: { ...s.preferences, theme } })),
      toggleSidebar: () =>
        set((s) => ({
          preferences: { ...s.preferences, sidebarCollapsed: !s.preferences.sidebarCollapsed },
        })),
    }),
    {
      name: 'flowforge-preferences',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ preferences: s.preferences }),
      merge: (persisted, current) => {
        const p = persisted as Partial<PreferencesState> | undefined;
        const prefs = { ...current.preferences, ...(p?.preferences || {}) };
        // Migrate old default name to Ram
        if (prefs.name === 'Alex Morgan') prefs.name = 'Ram';
        if (prefs.email === 'alex@flowforge.dev') prefs.email = 'ram@flowforge.dev';
        return { ...current, ...p, preferences: prefs };
      },
    },
  ),
);
