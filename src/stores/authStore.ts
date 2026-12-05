import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from '../services/storage';

interface AuthState {
  isAuthenticated: boolean;
  user: { name: string; email: string } | null;
  login: (email: string, name?: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (email, name) =>
        set({
          isAuthenticated: true,
          user: { email, name: name?.trim() || (email.split('@')[0] || 'Ram') },
        }),
      logout: () => set({ isAuthenticated: false, user: null }),
    }),
    {
      name: 'flowforge-auth',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ isAuthenticated: s.isAuthenticated, user: s.user }),
    },
  ),
);
