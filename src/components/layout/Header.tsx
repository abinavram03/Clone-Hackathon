import { Menu, Search, Plus, Moon, Sun, Command } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';
import { usePreferencesStore } from '../../stores/preferencesStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

interface Props {
  onMenuOpen: () => void;
  title: string;
  subtitle?: string;
  onNewTask?: () => void;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  searchInputId?: string;
}

export function Header({
  onMenuOpen,
  title,
  subtitle,
  onNewTask,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search tasks...',
  searchInputId = 'global-search',
}: Props) {
  const theme = usePreferencesStore((s) => s.preferences.theme);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const setQuickNavOpen = useUIStore((s) => s.setQuickNavOpen);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuOpen}
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          {subtitle && <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {onSearchChange !== undefined && (
          <div className="relative hidden md:block">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id={searchInputId}
              type="search"
              value={searchValue ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-56 rounded-md border border-slate-300 bg-slate-50 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 lg:w-72"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400 dark:border-slate-700 dark:bg-slate-800">
              /
            </kbd>
          </div>
        )}

        <button
          onClick={() => setQuickNavOpen(true)}
          className="hidden h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 sm:inline-flex"
          aria-label="Open quick navigation (Ctrl+K)"
          title="Quick navigation (Ctrl+K)"
        >
          <Command size={14} />
          <span className="hidden lg:inline">Quick nav</span>
          <kbd className="ml-1 rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-800">Ctrl K</kbd>
        </button>

        <button
          onClick={toggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 focus-ring"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {onNewTask && (
          <Button variant="primary" size="sm" onClick={onNewTask} className="hidden sm:inline-flex">
            <Plus size={16} />
            <span>New task</span>
          </Button>
        )}
        {onNewTask && (
          <Button variant="primary" size="icon" onClick={onNewTask} className="sm:hidden" aria-label="New task">
            <Plus size={16} />
          </Button>
        )}
      </div>
    </header>
  );
}
