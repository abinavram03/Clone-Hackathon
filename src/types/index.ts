export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string; // tailwind color key used for avatar
  rating: number; // 1-5
  points: number; // leaderboard score
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string | null; // ISO date (yyyy-mm-dd) or null
  color: string; // accent color key
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  projectId: string;
  dueDate: string | null; // ISO date
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export type ActivityType =
  | 'task_created'
  | 'task_updated'
  | 'task_deleted'
  | 'task_status_changed'
  | 'task_completed'
  | 'project_created'
  | 'project_updated'
  | 'project_deleted';

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  meta?: {
    taskId?: string;
    projectId?: string;
    from?: string;
    to?: string;
  };
  createdAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  name: string;
  email: string;
  role: string;
  notifications: {
    taskAssigned: boolean;
    dueDateReminders: boolean;
    projectUpdates: boolean;
  };
  sidebarCollapsed: boolean;
}

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  tone: ToastTone;
  message: string;
}

export interface TaskFilters {
  query: string;
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  assigneeId: string | 'all';
  projectId: string | 'all';
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortDir: 'asc' | 'desc';
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  active: 'Active',
  on_hold: 'On Hold',
  completed: 'Completed',
};

export const TASK_STATUSES: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'done'];
export const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
export const PROJECT_STATUSES: ProjectStatus[] = ['planning', 'active', 'on_hold', 'completed'];
