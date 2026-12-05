import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useUIStore } from '../../stores/uiStore';
import { useTeamStore } from '../../stores/teamStore';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../utils/cn';

export function RatingPrompt() {
  const ratingPrompt = useUIStore((s) => s.ratingPrompt);
  const close = useUIStore((s) => s.closeRatingPrompt);
  const members = useTeamStore((s) => s.members);
  const member = members.find((m) => m.id === ratingPrompt.memberId);
  const rateMember = useTeamStore((s) => s.rateMember);
  const showToast = useUIStore((s) => s.showToast);
  const [value, setValue] = useState(5);

  useEffect(() => {
    if (ratingPrompt.open) setValue(member?.rating ? Math.round(member.rating) : 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ratingPrompt.open, ratingPrompt.memberId]);

  const submit = () => {
    if (!ratingPrompt.memberId) return;
    rateMember(ratingPrompt.memberId, value);
    showToast(`Rated ${member?.name ?? 'employee'} ${value}/5.`, 'success');
    close();
  };

  return (
    <Modal open={ratingPrompt.open} onClose={close} title="Rate employee performance" description={ratingPrompt.taskTitle ? `Task completed: "${ratingPrompt.taskTitle}"` : 'Give a quick performance rating.'} width="sm">
      {member ? (
        <div>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
            <Avatar name={member.name} color={member.avatarColor} size="lg" />
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{member.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{member.role}</p>
            </div>
          </div>
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Rating</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setValue(n)}
                  className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800 focus-ring"
                  aria-label={`Rate ${n} star${n === 1 ? '' : 's'}`}
                >
                  <Star size={24} className={cn(n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600')} />
                </button>
              ))}
              <span className="ml-2 text-sm text-slate-600 dark:text-slate-300">{value}/5</span>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={close}>Skip</Button>
            <Button variant="primary" onClick={submit}>Save rating</Button>
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-500">Member not found.</div>
      )}
    </Modal>
  );
}
