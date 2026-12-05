import { useMemo, useState } from 'react';
import { Plus, Users, Mail, Trash2, Pencil, Star, Trophy } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useTeamStore } from '../stores/teamStore';
import { useTaskStore } from '../stores/taskStore';
import { useUIStore } from '../stores/uiStore';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import type { TeamMember } from '../types';

const AVATAR_COLORS = ['indigo', 'sky', 'emerald', 'rose', 'amber', 'violet', 'slate'];

interface FormState {
  name: string;
  email: string;
  role: string;
  avatarColor: string;
  rating: string;
}

const empty: FormState = { name: '', email: '', role: '', avatarColor: 'indigo', rating: '4.0' };

export function TeamPage() {
  const { openMobileNav } = useLayout();
  const members = useTeamStore((s) => s.members);
  const addMember = useTeamStore((s) => s.addMember);
  const updateMember = useTeamStore((s) => s.updateMember);
  const deleteMember = useTeamStore((s) => s.deleteMember);
  const tasks = useTaskStore((s) => s.tasks);
  const reassignTasksForMember = useTaskStore((s) => s.reassignTasksForMember);
  const showToast = useUIStore((s) => s.showToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tasks) {
      if (t.assigneeId) map.set(t.assigneeId, (map.get(t.assigneeId) || 0) + 1);
    }
    return map;
  }, [tasks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q) || m.email.toLowerCase().includes(q));
  }, [members, query]);

  const openCreate = () => { setEditing(null); setForm(empty); setErrors({}); setTouched(false); setModalOpen(true); };
  const openEdit = (m: TeamMember) => { setEditing(m); setForm({ name: m.name, email: m.email, role: m.role, avatarColor: m.avatarColor, rating: String(m.rating ?? 4.0) }); setErrors({}); setTouched(false); setModalOpen(true); };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.role.trim()) next.role = 'Role is required.';
    const r = Number(form.rating);
    if (Number.isNaN(r) || r < 1 || r > 5) next.rating = 'Rating must be between 1 and 5.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validate()) return;
    const payload = { name: form.name.trim(), email: form.email.trim(), role: form.role.trim(), avatarColor: form.avatarColor, rating: Number(form.rating), points: editing?.points ?? 0 };
    if (editing) {
      updateMember(editing.id, payload);
      showToast('Team member updated.', 'success');
    } else {
      addMember(payload);
      showToast('Team member added.', 'success');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!confirmId) return;
    const m = members.find((x) => x.id === confirmId);
    reassignTasksForMember(confirmId);
    deleteMember(confirmId);
    showToast(`${m?.name ?? 'Member'} removed. Their tasks were unassigned.`, 'success');
    setConfirmId(null);
  };

  return (
    <div className="min-h-screen">
      <Header
        title="Team"
        subtitle="Manage your workspace members"
        onMenuOpen={openMobileNav}
        onNewTask={() => useUIStore.getState().openTaskModal()}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search team..."
      />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400">{members.length} member{members.length === 1 ? '' : 's'} in this workspace</p>
          <Button variant="primary" onClick={openCreate}><Plus size={16} />Add member</Button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={members.length === 0 ? 'No team members yet' : 'No matching members'}
            description={members.length === 0 ? 'Add team members to assign tasks and collaborate.' : 'Try a different search term.'}
            actionLabel={members.length === 0 ? 'Add member' : undefined}
            onAction={members.length === 0 ? openCreate : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((m) => {
              const assigned = counts.get(m.id) || 0;
              return (
                <article key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={m.name} color={m.avatarColor} size="lg" />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">{m.name}</h3>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{m.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(m)} className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label={`Edit ${m.name}`}><Pencil size={15} /></button>
                      <button onClick={() => setConfirmId(m.id)} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400" aria-label={`Remove ${m.name}`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Mail size={14} className="text-slate-400" />
                    <span className="truncate">{m.email}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="rounded-md bg-slate-50 px-2 py-2 text-center dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Points</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{m.points ?? 0}</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-2 py-2 text-center dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Rating</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white"><Star size={12} className="fill-amber-400 text-amber-400" />{(m.rating ?? 0).toFixed(1)}</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-2 py-2 text-center dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Tasks</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{assigned}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit team member' : 'Add team member'} description={editing ? 'Update member details.' : 'Add a new member to your workspace.'}>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Full name *" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Jordan Lee" error={touched ? errors.name : undefined} autoFocus />
          <Input label="Email *" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="jordan@flowforge.dev" error={touched ? errors.email : undefined} />
          <Input label="Role *" value={form.role} onChange={(e) => set('role', e.target.value)} placeholder="e.g. Frontend Engineer" error={touched ? errors.role : undefined} />
          <Input label="Rating (1-5) *" type="number" min={1} max={5} step={0.1} value={form.rating} onChange={(e) => set('rating', e.target.value)} error={touched ? (errors as any).rating : undefined} />
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Avatar color</span>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => set('avatarColor', c)} className={`h-8 w-8 rounded-full border-2 ${form.avatarColor === c ? 'border-slate-900 dark:border-white' : 'border-transparent'}`} aria-label={c} title={c}>
                  <span className={`block h-full w-full rounded-full bg-${c}-500`} style={{ backgroundColor: colorHex(c) }} />
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editing ? 'Save changes' : 'Add member'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={confirmDelete}
        title="Remove team member"
        message="This member will be removed from the workspace. Their assigned tasks will become unassigned."
        confirmLabel="Remove member"
      />
    </div>
  );
}

function colorHex(name: string): string {
  const map: Record<string, string> = { indigo: '#6366f1', sky: '#0ea5e9', emerald: '#10b981', rose: '#f43f5e', amber: '#f59e0b', violet: '#8b5cf6', slate: '#64748b' };
  return map[name] || '#64748b';
}
