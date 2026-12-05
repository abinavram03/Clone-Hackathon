import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { QuickNav } from '../components/layout/QuickNav';
import { ToastHost } from '../components/ui/ToastHost';
import { TaskModal } from '../components/tasks/TaskModal';
import { RatingPrompt } from '../components/team/RatingPrompt';
import { usePreferencesStore } from '../stores/preferencesStore';
import { useUIStore } from '../stores/uiStore';
import { useTaskStore } from '../stores/taskStore';
import { cn } from '../utils/cn';

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  return false;
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = usePreferencesStore((s) => s.preferences.theme);
  const collapsed = usePreferencesStore((s) => s.preferences.sidebarCollapsed);
  const openTaskModal = useUIStore((s) => s.openTaskModal);
  const closeTaskModal = useUIStore((s) => s.closeTaskModal);
  const taskModal = useUIStore((s) => s.taskModal);
  const setQuickNavOpen = useUIStore((s) => s.setQuickNavOpen);
  const quickNavOpen = useUIStore((s) => s.quickNavOpen);
  const undo = useTaskStore((s) => s.undo);
  const redo = useTaskStore((s) => s.redo);
  const location = useLocation();

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const typing = isTypingTarget(e.target);
      const mod = e.metaKey || e.ctrlKey;

      // Ctrl/Cmd + K: quick nav
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickNavOpen(!quickNavOpen);
        return;
      }

      // Undo/redo for task operations
      if (mod && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (typing) return;
        e.preventDefault();
        undo();
        return;
      }
      if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (typing) return;
        e.preventDefault();
        redo();
        return;
      }

      if (typing || mod || e.altKey) return;

      // N: new task
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openTaskModal();
        return;
      }

      // / : focus search
      if (e.key === '/') {
        const search = document.getElementById('global-search') as HTMLInputElement | null;
        if (search) {
          e.preventDefault();
          search.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTaskModal, setQuickNavOpen, quickNavOpen, undo, redo]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className={cn('min-h-screen transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
        {/* Provide mobile open handler via context would be nice, but simple prop drilling via outlet context works */}
        <Outlet context={{ openMobileNav: () => setMobileOpen(true) }} />
      </div>

      <QuickNav />
      <TaskModal
        open={taskModal.open}
        onClose={closeTaskModal}
        taskId={taskModal.taskId}
        defaultStatus={taskModal.defaultStatus}
        defaultProjectId={taskModal.defaultProjectId}
      />
      <RatingPrompt />
      <ToastHost />
    </div>
  );
}

export interface LayoutOutletContext {
  openMobileNav: () => void;
}
