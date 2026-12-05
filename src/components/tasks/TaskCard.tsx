import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatDate, isOverdue, isDueSoon } from '../../utils/date';
import { PriorityBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import type { Task, TeamMember, Project } from '../../types';

interface Props {
  task: Task;
  project?: Project;
  assignee?: TeamMember;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, project, assignee, onEdit, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { taskId: task.id, status: task.status },
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;
  const overdue = isOverdue(task.dueDate, task.status);
  const soon = isDueSoon(task.dueDate, task.status);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group rounded-lg border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-700 dark:bg-slate-900',
        isDragging && 'opacity-50 shadow-lg ring-2 ring-brand-400 rotate-[2deg]',
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...listeners}
          {...attributes}
          className="mt-0.5 shrink-0 cursor-grab rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-300"
          aria-label={`Drag task ${task.title}`}
        >
          <GripVertical size={15} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <button
              onClick={() => onEdit(task)}
              className="text-left text-sm font-medium text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400 line-clamp-2"
            >
              {task.title}
            </button>
            <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <button
                onClick={() => onEdit(task)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Edit task"
              >
                <Pencil size={13} />
              </button>
              <button
                onClick={() => onDelete(task)}
                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                aria-label="Delete task"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{task.description}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {project && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300 max-w-[140px] truncate">
                {project.name}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs">
              <Calendar size={13} className={cn(overdue ? 'text-rose-500' : soon ? 'text-amber-500' : 'text-slate-400')} />
              <span className={cn(overdue ? 'text-rose-600 dark:text-rose-400 font-medium' : soon ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400')}>
                {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
              </span>
            </div>
            {assignee ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <Avatar name={assignee.name} color={assignee.avatarColor} size="sm" />
                <span className="truncate text-[11px] text-slate-500 dark:text-slate-400 max-w-[80px]">{assignee.name.split(' ')[0]}</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">Unassigned</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
