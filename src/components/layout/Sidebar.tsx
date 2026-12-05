import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  KanbanSquare,
  Users,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  Hexagon,
  X,
  Trophy,
  BookOpen,
  LogOut,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { usePreferencesStore } from '../../stores/preferencesStore';
import { useAuthStore } from '../../stores/authStore';
import { Avatar } from '../ui/Avatar';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban, end: false },
  { to: '/board', label: 'Board', icon: KanbanSquare, end: false },
  { to: '/team', label: 'Team', icon: Users, end: false },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, end: false },
  { to: '/activity', label: 'Activity', icon: Activity, end: false },
  { to: '/summary', label: 'Project Summary', icon: BookOpen, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

interface Props {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ mobileOpen, onMobileClose }: Props) {
  const collapsed = usePreferencesStore((s) => s.preferences.sidebarCollapsed);
  const toggle = usePreferencesStore((s) => s.toggleSidebar);
  const name = usePreferencesStore((s) => s.preferences.name);
  const role = usePreferencesStore((s) => s.preferences.role);
  const logout = useAuthStore((s) => s.logout);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={onMobileClose} aria-hidden="true" />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-all duration-200',
          // mobile
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          // desktop width
          collapsed ? 'lg:w-[72px]' : 'lg:w-64',
          'w-64',
        )}
      >
        <div className={cn('flex h-16 items-center border-b border-slate-200 px-4 dark:border-slate-800', collapsed ? 'lg:justify-center' : 'justify-between')}>
          <div className={cn('flex items-center gap-2.5', collapsed && 'lg:gap-0')}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
              <Hexagon size={18} className="fill-brand-500/30" />
            </div>
            <span className={cn('text-base font-semibold tracking-tight text-slate-900 dark:text-white', collapsed && 'lg:hidden')}>
              Mission Master
            </span>
          </div>
          <button
            onClick={onMobileClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className={cn('mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500', collapsed && 'lg:hidden')}>
            Workspace
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onMobileClose}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        collapsed && 'lg:justify-center lg:px-2',
                        isActive
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                      )
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            onClick={toggle}
            className={cn(
              'mb-3 hidden w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:flex',
              collapsed && 'justify-center px-2',
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <span className={cn(collapsed && 'lg:hidden')}>Collapse</span>
          </button>

          <div className={cn('flex items-center gap-3 rounded-lg px-2 py-2', collapsed && 'lg:justify-center lg:px-0')}>
            <Avatar name={name} color="indigo" size="md" />
            <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{name}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className={cn(
              'mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
              collapsed && 'lg:justify-center lg:px-2'
            )}
            title="Log out"
          >
            <LogOut size={16} />
            <span className={cn(collapsed && 'lg:hidden')}>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
