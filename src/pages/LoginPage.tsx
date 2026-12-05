import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Hexagon, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { usePreferencesStore } from '../stores/preferencesStore';

export function LoginPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const login = useAuthStore((s) => s.login);
  const updatePreferences = usePreferencesStore((s) => s.updatePreferences);
  const theme = usePreferencesStore((s) => s.preferences.theme);
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  const [email, setEmail] = useState('ram@missionmaster.dev');
  const [password, setPassword] = useState('ram123');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email.';
    if (!password.trim()) next.password = 'Password is required.';
    else if (password.trim().length < 4) next.password = 'Password must be at least 4 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    // Simple demo authentication (prototype)
    window.setTimeout(() => {
      const name = email.trim().toLowerCase().startsWith('ram') ? 'Ram' : email.split('@')[0];
      login(email.trim(), name);
      updatePreferences({ name, email: email.trim() });
      setLoading(false);
      navigate('/', { replace: true });
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Hexagon size={24} className="fill-brand-500/30" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Mission Master</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Sign in to manage your projects and workflow.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Login to continue to your workspace.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</span>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
                  placeholder="you@example.com"
                  className={`h-10 w-full rounded-md border bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-700 ${errors.email ? 'border-rose-400' : 'border-slate-300'}`}
                />
              </div>
              {errors.email && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{errors.email}</span>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</span>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); }}
                  placeholder="Enter password"
                  className={`h-10 w-full rounded-md border bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-700 ${errors.password ? 'border-rose-400' : 'border-slate-300'}`}
                />
              </div>
              {errors.password && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{errors.password}</span>}
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60 transition-colors focus-ring"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/40">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">Demo login:</span> ram@missionmaster.dev / ram123
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Mission Master &copy; 2026 &middot; Project management workspace
        </p>
      </div>
    </div>
  );
}
