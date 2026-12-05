import { useState } from 'react';
import { Save, Moon, Sun, Bell, User, Keyboard } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { usePreferencesStore } from '../stores/preferencesStore';
import { useUIStore } from '../stores/uiStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { cn } from '../utils/cn';

export function SettingsPage() {
  const { openMobileNav } = useLayout();
  const preferences = usePreferencesStore((s) => s.preferences);
  const updatePreferences = usePreferencesStore((s) => s.updatePreferences);
  const updateNotifications = usePreferencesStore((s) => s.updateNotifications);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const showToast = useUIStore((s) => s.showToast);

  const [name, setName] = useState(preferences.name);
  const [email, setEmail] = useState(preferences.email);
  const [role, setRole] = useState(preferences.role);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    updatePreferences({ name: name.trim(), email: email.trim(), role: role.trim() || 'Member' });
    showToast('Profile settings saved.', 'success');
  };

  const toggleNotif = (key: keyof typeof preferences.notifications) => {
    updateNotifications({ [key]: !preferences.notifications[key] });
    showToast('Notification preference updated.', 'success');
  };

  const shortcuts = [
    { keys: ['N'], description: 'Create a new task' },
    { keys: ['/'], description: 'Focus search' },
    { keys: ['Ctrl', 'K'], description: 'Open quick navigation' },
    { keys: ['Ctrl', 'Z'], description: 'Undo last task action' },
    { keys: ['Ctrl', 'Y'], description: 'Redo task action' },
    { keys: ['Esc'], description: 'Close active modal' },
  ];

  return (
    <div className="min-h-screen">
      <Header title="Settings" subtitle="Manage your workspace preferences" onMenuOpen={openMobileNav} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Profile */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <User size={18} className="text-slate-500" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Profile</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Your personal information shown in the workspace.</p>
              </div>
            </div>
          </div>
          <form onSubmit={saveProfile} className="p-5 space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Name *" value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }} error={errors.name} />
              <Input label="Email *" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }} error={errors.email} />
            </div>
            <div className="max-w-sm">
              <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Workspace Owner" />
            </div>
            <div className="pt-2">
              <Button type="submit" variant="primary"><Save size={15} />Save profile</Button>
            </div>
          </form>
        </section>

        {/* Appearance */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sun size={18} className="text-slate-500" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Choose how Mission Master looks for you.</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-3">Theme</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-md">
              <button
                onClick={() => { setTheme('light'); showToast('Switched to light theme.', 'success'); }}
                className={cn(
                  'flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                  preferences.theme === 'light'
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/30 dark:text-brand-300 dark:border-brand-500'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                )}
              >
                <Sun size={18} />
                <div>
                  <p className="text-sm font-medium">Light</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Bright, clean workspace</p>
                </div>
              </button>
              <button
                onClick={() => { setTheme('dark'); showToast('Switched to dark theme.', 'success'); }}
                className={cn(
                  'flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                  preferences.theme === 'dark'
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/30 dark:text-brand-300 dark:border-brand-500'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                )}
              >
                <Moon size={18} />
                <div>
                  <p className="text-sm font-medium">Dark</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Easy on the eyes</p>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-slate-500" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Choose what updates you want to be notified about.</p>
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <NotifRow label="Task assignments" description="Get notified when a task is assigned to you." checked={preferences.notifications.taskAssigned} onChange={() => toggleNotif('taskAssigned')} />
            <NotifRow label="Due date reminders" description="Reminders for tasks approaching their due date." checked={preferences.notifications.dueDateReminders} onChange={() => toggleNotif('dueDateReminders')} />
            <NotifRow label="Project updates" description="Updates when projects are created or changed." checked={preferences.notifications.projectUpdates} onChange={() => toggleNotif('projectUpdates')} />
          </div>
        </section>

        {/* Shortcuts */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Keyboard size={18} className="text-slate-500" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Keyboard shortcuts</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Work faster with these shortcuts.</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {shortcuts.map((s) => (
                <li key={s.description} className="flex items-center justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/40">
                  <span className="text-sm text-slate-700 dark:text-slate-300">{s.description}</span>
                  <span className="flex items-center gap-1">
                    {s.keys.map((k) => (
                      <kbd key={k} className="inline-flex min-w-[1.75rem] items-center justify-center rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Shortcuts are disabled while typing in a text field.</p>
          </div>
        </section>
      </main>
    </div>
  );
}

function NotifRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <button
        onClick={onChange}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-ring',
          checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700',
        )}
      >
        <span className={cn('inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform', checked ? 'translate-x-6' : 'translate-x-1')} />
      </button>
    </div>
  );
}
