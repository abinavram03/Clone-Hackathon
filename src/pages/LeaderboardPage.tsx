import { useMemo } from 'react';
import { Trophy, Star, Medal, TrendingUp } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useLayout } from '../hooks/useLayout';
import { useTeamStore } from '../stores/teamStore';
import { useTaskStore } from '../stores/taskStore';
import { useUIStore } from '../stores/uiStore';
import { Avatar } from '../components/ui/Avatar';
import { cn } from '../utils/cn';

export function LeaderboardPage() {
  const { openMobileNav } = useLayout();
  const members = useTeamStore((s) => s.members);
  const tasks = useTaskStore((s) => s.tasks);
  const openRatingPrompt = useUIStore((s) => s.openRatingPrompt);

  const rows = useMemo(() => {
    return members
      .map((m) => {
        const memberTasks = tasks.filter((t) => t.assigneeId === m.id);
        const completed = memberTasks.filter((t) => t.status === 'done').length;
        const inProgress = memberTasks.filter((t) => t.status === 'in_progress').length;
        return { member: m, completed, inProgress, total: memberTasks.length };
      })
      .sort((a, b) => {
        if (b.member.points !== a.member.points) return b.member.points - a.member.points;
        if (b.member.rating !== a.member.rating) return b.member.rating - a.member.rating;
        return b.completed - a.completed;
      })
      .map((r, i) => ({ ...r, rank: i + 1 }));
  }, [members, tasks]);

  const top = rows[0];

  return (
    <div className="min-h-screen">
      <Header title="Leaderboard" subtitle="See how the team is performing" onMenuOpen={openMobileNav} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Top performer</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"><Trophy size={18} /></div>
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-white truncate">{top?.member.name ?? '—'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{top ? `${top.member.points} pts · ${top.member.rating.toFixed(1)} rating` : 'No data yet'}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Team members</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400"><Medal size={18} /></div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">{members.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Competing on the board</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Tasks completed</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"><TrendingUp size={18} /></div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">{tasks.filter((t) => t.status === 'done').length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total completed across team</p>
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Overall rankings</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Points are awarded when tasks are completed (Urgent 20, High 15, Medium 10, Low 5) and when projects are completed (+25 bonus).</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950/40 text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Rank</th>
                  <th className="px-5 py-3 font-semibold">Employee</th>
                  <th className="px-5 py-3 font-semibold">Points</th>
                  <th className="px-5 py-3 font-semibold">Rating</th>
                  <th className="px-5 py-3 font-semibold">Completed</th>
                  <th className="px-5 py-3 font-semibold">In Progress</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.member.id} className={cn('hover:bg-slate-50 dark:hover:bg-slate-800/40', r.rank === 1 && 'bg-amber-50/40 dark:bg-amber-950/10')}>
                    <td className="px-5 py-4">
                      <span className={cn('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-semibold',
                        r.rank === 1 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' :
                        r.rank === 2 ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' :
                        r.rank === 3 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' :
                        'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      )}>
                        {r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : `#${r.rank}`}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.member.name} color={r.member.avatarColor} />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">{r.member.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{r.member.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{r.member.points}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span>{r.member.rating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{r.completed}</td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{r.inProgress}</td>
                    <td className="px-5 py-4">
                      <button onClick={() => openRatingPrompt(r.member.id, 'Manual performance review')} className="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
                        Rate
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-500 dark:text-slate-400">No team members yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
