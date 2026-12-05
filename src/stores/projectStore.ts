import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Project } from '../types';
import { uid } from '../utils/id';
import { safeStorage } from '../services/storage';
import { seedProjects } from '../data/seed';
import { logActivity } from './activityStore';
import { useTaskStore } from './taskStore';
import { useTeamStore } from './teamStore';

interface ProjectState {
  projects: Project[];
  addProject: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project;
  updateProject: (id: string, patch: Partial<Omit<Project, 'id' | 'createdAt'>>) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string | null | undefined) => Project | undefined;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: seedProjects,
      addProject: (data) => {
        const now = new Date().toISOString();
        const project: Project = { ...data, id: uid('proj'), createdAt: now, updatedAt: now };
        set((s) => ({ projects: [project, ...s.projects] }));
        logActivity('project_created', `Created project "${project.name}"`, { projectId: project.id });
        return project;
      },
      updateProject: (id, patch) => {
        const existing = get().projects.find((p) => p.id === id);
        if (!existing) return;
        const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
        set((s) => ({ projects: s.projects.map((p) => (p.id === id ? updated : p)) }));
        logActivity('project_updated', `Updated project "${updated.name}"`, { projectId: id });

        // When a project is completed, award a bonus to members who contributed tasks.
        if (patch.status === 'completed' && existing.status !== 'completed') {
          const tasks = useTaskStore.getState().tasks.filter((t) => t.projectId === id && t.assigneeId);
          const unique = Array.from(new Set(tasks.map((t) => t.assigneeId).filter(Boolean))) as string[];
          unique.forEach((memberId) => useTeamStore.getState().awardPoints(memberId, 25));
          if (unique.length > 0) {
            logActivity('project_updated', `Project "${updated.name}" completed — team bonus points awarded`, { projectId: id });
          }
        }
      },
      deleteProject: (id) => {
        const existing = get().projects.find((p) => p.id === id);
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
        if (existing) {
          logActivity('project_deleted', `Deleted project "${existing.name}"`, { projectId: id });
        }
      },
      getProject: (id) => (id ? get().projects.find((p) => p.id === id) : undefined),
    }),
    {
      name: 'flowforge-projects',
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ projects: s.projects }),
    },
  ),
);
