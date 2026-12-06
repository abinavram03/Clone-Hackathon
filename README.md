# Mission Master

Mission Master is a modern project management and visual workflow workspace built for the haX.baby Clone Hackathon. It combines project tracking, a Kanban board, team management, activity history, and workspace settings in a clean, responsive UI.

## Features

- **Dashboard** — workspace overview with project/task stats, progress, recent activity, and upcoming deadlines
- **Projects** — create, edit, delete projects with status, deadlines, and progress tracking
- **Kanban board** — drag-and-drop tasks across Backlog / To Do / In Progress / Done
- **Task management** — create, edit, delete tasks with priority, assignee, due date, and project association
- **Search & filters** — instant search, filter by status/priority/assignee/project, sort and clear filters
- **Team workspace** — manage members and see assigned task counts
- **Activity history** — chronological log of key workspace actions
- **Settings** — profile, light/dark theme, notification preferences, keyboard shortcuts
- **Persistence** — localStorage-backed state (refresh-safe, no backend required)
- **UX details** — responsive layout, modals, toasts, confirmations, validation, empty states, undo/redo for task actions

## Tech Stack

**Frontend**
- React + TypeScript + Vite
- Tailwind CSS
- Zustand (state management)
- React Router (navigation)
- dnd-kit (drag and drop)
- Lucide React (icons)

**Backend skeleton (ready for integration)**
- Node.js + Express (REST API)
- PostgreSQL + Prisma (schema included in `server/`)

The prototype runs fully in the browser using localStorage. The `server/` folder contains a Prisma schema and Express skeleton so the app can be connected to PostgreSQL later.

## Getting Started

### Prerequisites
- Node.js 18+ (tested with Node 24)
- npm

### Install & run

```bash
npm install
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173`).

### Build

```bash
npm run build
npm run preview
```

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `N` | Create new task |
| `/` | Focus search (on pages with search) |
| `Ctrl/Cmd + K` | Open quick navigation |
| `Ctrl/Cmd + Z` | Undo last task action |
| `Ctrl/Cmd + Y` (or `Ctrl/Cmd + Shift + Z`) | Redo task action |
| `Esc` | Close active modal |

Shortcuts are disabled while typing in input fields.

## Project Structure

```text
src/
  components/    Reusable UI and feature components
  pages/         Route-level pages
  layouts/       App layout shell
  stores/        Zustand stores (projects, tasks, team, activity, preferences, UI)
  types/         Shared TypeScript types
  utils/         Helpers (dates, ids, classnames)
  services/      Storage abstraction
  hooks/         Custom hooks
  data/          Seed data for first-run experience
server/          Express + Prisma backend skeleton
```

## Notes

- Sample data is loaded only when no saved workspace data exists.
- Task/project/team/activity changes persist in localStorage.
- Deleting a project also removes its tasks (with confirmation).
- Deleting a team member unassigns their tasks.
