import type { Project, Task, TeamMember, Activity, UserPreferences } from '../types';
import { uid } from '../utils/id';

// Fixed IDs for seed data so relations are stable on first load.
const P_WEB = 'proj_web';
const P_MOBILE = 'proj_mobile';
const P_BRAND = 'proj_brand';

const M_AVA = 'mem_ava';
const M_LIAM = 'mem_liam';
const M_NOAH = 'mem_noah';
const M_MIA = 'mem_mia';

const now = '2026-12-01T09:00:00.000Z';
const recent = '2026-12-04T14:30:00.000Z';
const today = '2026-12-05T08:15:00.000Z';

export const seedMembers: TeamMember[] = [
  { id: M_AVA, name: 'Ava Reynolds', email: 'ava@flowforge.dev', role: 'Product Lead', avatarColor: 'indigo', rating: 4.8, points: 120, createdAt: now },
  { id: M_LIAM, name: 'Liam Carter', email: 'liam@flowforge.dev', role: 'Frontend Engineer', avatarColor: 'sky', rating: 4.5, points: 95, createdAt: now },
  { id: M_NOAH, name: 'Noah Patel', email: 'noah@flowforge.dev', role: 'Backend Engineer', avatarColor: 'emerald', rating: 4.6, points: 110, createdAt: now },
  { id: M_MIA, name: 'Mia Chen', email: 'mia@flowforge.dev', role: 'Product Designer', avatarColor: 'rose', rating: 4.7, points: 135, createdAt: now },
];

export const seedProjects: Project[] = [
  {
    id: P_WEB,
    name: 'Website Redesign',
    description: 'Refresh the marketing site with a new visual system, clearer messaging, and improved conversion flow.',
    status: 'active',
    deadline: '2026-12-20',
    color: 'indigo',
    createdAt: now,
    updatedAt: recent,
  },
  {
    id: P_MOBILE,
    name: 'Mobile App Launch',
    description: 'Ship the first public release of the FlowForge mobile companion with core task workflows.',
    status: 'active',
    deadline: '2027-01-15',
    color: 'sky',
    createdAt: now,
    updatedAt: today,
  },
  {
    id: P_BRAND,
    name: 'Brand Refresh',
    description: 'Update brand guidelines, voice, and visual assets for consistency across product and marketing.',
    status: 'planning',
    deadline: '2027-02-01',
    color: 'violet',
    createdAt: recent,
    updatedAt: recent,
  },
];

export const seedTasks: Task[] = [
  {
    id: 'task_1',
    title: 'Design new homepage hero',
    description: 'Create a clear hero section with updated value proposition, product visual, and primary CTA.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: M_MIA,
    projectId: P_WEB,
    dueDate: '2026-12-08',
    createdAt: now,
    updatedAt: today,
    completedAt: null,
  },
  {
    id: 'task_2',
    title: 'Implement authentication flow',
    description: 'Build sign-in, sign-up, and password reset screens with proper validation and error states.',
    status: 'todo',
    priority: 'urgent',
    assigneeId: M_NOAH,
    projectId: P_MOBILE,
    dueDate: '2026-12-06',
    createdAt: now,
    updatedAt: recent,
    completedAt: null,
  },
  {
    id: 'task_3',
    title: 'Set up analytics dashboard',
    description: 'Define key metrics and wire up the dashboard widgets for project and task health.',
    status: 'backlog',
    priority: 'medium',
    assigneeId: M_AVA,
    projectId: P_WEB,
    dueDate: '2026-12-18',
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  },
  {
    id: 'task_4',
    title: 'Write onboarding copy',
    description: 'Draft friendly, concise onboarding messages for the first-run experience.',
    status: 'done',
    priority: 'low',
    assigneeId: M_AVA,
    projectId: P_MOBILE,
    dueDate: '2026-12-03',
    createdAt: '2026-11-28T10:00:00.000Z',
    updatedAt: '2026-12-03T16:00:00.000Z',
    completedAt: '2026-12-03T16:00:00.000Z',
  },
  {
    id: 'task_5',
    title: 'Audit component accessibility',
    description: 'Review color contrast, keyboard navigation, and ARIA labels across core components.',
    status: 'todo',
    priority: 'high',
    assigneeId: M_LIAM,
    projectId: P_WEB,
    dueDate: '2026-12-10',
    createdAt: recent,
    updatedAt: recent,
    completedAt: null,
  },
  {
    id: 'task_6',
    title: 'Define mobile navigation pattern',
    description: 'Explore bottom nav vs drawer patterns and document the recommended approach.',
    status: 'in_progress',
    priority: 'medium',
    assigneeId: M_MIA,
    projectId: P_MOBILE,
    dueDate: '2026-12-12',
    createdAt: recent,
    updatedAt: today,
    completedAt: null,
  },
  {
    id: 'task_7',
    title: 'Set up project billing estimates',
    description: 'Gather scope estimates and draft the initial milestone breakdown for stakeholders.',
    status: 'backlog',
    priority: 'low',
    assigneeId: M_NOAH,
    projectId: P_BRAND,
    dueDate: '2027-01-10',
    createdAt: recent,
    updatedAt: recent,
    completedAt: null,
  },
  {
    id: 'task_8',
    title: 'Polish task card interactions',
    description: 'Improve hover, focus, and drag states on task cards for a smoother board experience.',
    status: 'todo',
    priority: 'medium',
    assigneeId: M_LIAM,
    projectId: P_WEB,
    dueDate: '2026-12-09',
    createdAt: today,
    updatedAt: today,
    completedAt: null,
  },
  {
    id: 'task_9',
    title: 'Prepare launch checklist',
    description: 'Create a cross-functional checklist covering QA, support, and marketing readiness.',
    status: 'backlog',
    priority: 'high',
    assigneeId: M_AVA,
    projectId: P_MOBILE,
    dueDate: '2027-01-05',
    createdAt: today,
    updatedAt: today,
    completedAt: null,
  },
  {
    id: 'task_10',
    title: 'Update color tokens',
    description: 'Align the product palette with the refreshed brand guidelines and document usage.',
    status: 'done',
    priority: 'medium',
    assigneeId: M_MIA,
    projectId: P_BRAND,
    dueDate: '2026-12-02',
    createdAt: '2026-11-25T09:00:00.000Z',
    updatedAt: '2026-12-02T11:00:00.000Z',
    completedAt: '2026-12-02T11:00:00.000Z',
  },
];

export const seedActivities: Activity[] = [
  { id: uid('act'), type: 'project_created', message: 'Created project "Website Redesign"', meta: { projectId: P_WEB }, createdAt: now },
  { id: uid('act'), type: 'project_created', message: 'Created project "Mobile App Launch"', meta: { projectId: P_MOBILE }, createdAt: now },
  { id: uid('act'), type: 'task_created', message: 'Created task "Design new homepage hero"', meta: { taskId: 'task_1', projectId: P_WEB }, createdAt: recent },
  { id: uid('act'), type: 'task_status_changed', message: 'Moved "Design new homepage hero" to In Progress', meta: { taskId: 'task_1', from: 'todo', to: 'in_progress' }, createdAt: today },
  { id: uid('act'), type: 'task_completed', message: 'Completed "Write onboarding copy"', meta: { taskId: 'task_4', projectId: P_MOBILE }, createdAt: '2026-12-03T16:00:00.000Z' },
  { id: uid('act'), type: 'project_created', message: 'Created project "Brand Refresh"', meta: { projectId: P_BRAND }, createdAt: recent },
  { id: uid('act'), type: 'task_created', message: 'Created task "Polish task card interactions"', meta: { taskId: 'task_8', projectId: P_WEB }, createdAt: today },
];

export const defaultPreferences: UserPreferences = {
  theme: 'light',
  name: 'Ram',
  email: 'ram@flowforge.dev',
  role: 'Workspace Owner',
  notifications: {
    taskAssigned: true,
    dueDateReminders: true,
    projectUpdates: false,
  },
  sidebarCollapsed: false,
};
