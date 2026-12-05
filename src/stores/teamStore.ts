import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TeamMember } from '../types';
import { uid } from '../utils/id';
import { safeStorage } from '../services/storage';
import { seedMembers } from '../data/seed';

interface TeamState {
  members: TeamMember[];
  addMember: (data: Omit<TeamMember, 'id' | 'createdAt'>) => TeamMember;
  updateMember: (id: string, patch: Partial<Omit<TeamMember, 'id' | 'createdAt'>>) => void;
  deleteMember: (id: string) => void;
  getMember: (id: string | null | undefined) => TeamMember | undefined;
  awardPoints: (id: string, points: number) => void;
  rateMember: (id: string, rating: number) => void;
}

function normalizeMember(m: any): TeamMember {
  return {
    id: String(m.id),
    name: String(m.name ?? 'Unnamed'),
    email: String(m.email ?? ''),
    role: String(m.role ?? 'Member'),
    avatarColor: String(m.avatarColor ?? 'slate'),
    rating: typeof m.rating === 'number' && !Number.isNaN(m.rating) ? Math.min(5, Math.max(1, m.rating)) : 4.0,
    points: typeof m.points === 'number' && !Number.isNaN(m.points) ? Math.max(0, Math.round(m.points)) : 0,
    createdAt: String(m.createdAt ?? new Date().toISOString()),
  };
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      members: seedMembers,
      addMember: (data) => {
        const member: TeamMember = {
          ...data,
          id: uid('mem'),
          rating: typeof data.rating === 'number' ? data.rating : 4.0,
          points: typeof data.points === 'number' ? data.points : 0,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ members: [...s.members, member] }));
        return member;
      },
      updateMember: (id, patch) =>
        set((s) => ({ members: s.members.map((m) => (m.id === id ? normalizeMember({ ...m, ...patch }) : m)) })),
      deleteMember: (id) => set((s) => ({ members: s.members.filter((m) => m.id !== id) })),
      getMember: (id) => (id ? get().members.find((m) => m.id === id) : undefined),
      awardPoints: (id, points) =>
        set((s) => ({
          members: s.members.map((m) => (m.id === id ? { ...m, points: Math.max(0, (m.points || 0) + points) } : m)),
        })),
      rateMember: (id, rating) =>
        set((s) => ({
          members: s.members.map((m) => (m.id === id ? { ...m, rating: Math.min(5, Math.max(1, rating)) } : m)),
        })),
    }),
    {
      name: 'flowforge-team',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ members: s.members }),
      merge: (persisted, current) => {
        const p = persisted as Partial<TeamState> | undefined;
        return {
          ...current,
          ...p,
          members: Array.isArray(p?.members) ? p!.members.map(normalizeMember) : current.members,
        };
      },
    },
  ),
);
