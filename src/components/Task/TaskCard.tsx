import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarDays, Paperclip, MessageSquare, FolderOpen } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { TagBadge } from './TagBadge';
import { useTasks } from '../../hooks/useTasks';
import { formatRelativeDeadline } from '../../utils/helpers';
import type { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  isOverlay?: boolean;
}

export function TaskCard({ task, isOverlay = false }: TaskCardProps) {
  const { openModal, tags } = useTasks();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const deadlineInfo = task.deadline ? formatRelativeDeadline(task.deadline) : null;

  // Resolve tag objects for this task
  const taskTags = (task.tagIds ?? [])
    .map(id => tags.find(t => t.id === id))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);
  const visibleTags = taskTags.slice(0, 3);
  const extraTagCount = taskTags.length - 3;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        if (!isDragging) openModal(task);
      }}
      className={`bg-white rounded-xl p-3 sm:p-3.5 shadow-sm border border-gray-200/80 cursor-grab active:cursor-grabbing
        transition-all duration-150 touch-manipulation
        ${isDragging ? 'opacity-40 scale-[0.98]' : 'hover:shadow-md hover:border-gray-300'}
        ${isOverlay ? 'shadow-xl ring-2 ring-blue-400/50 rotate-2 scale-105' : ''}
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
      </div>

      <h3 className="font-medium text-sm text-gray-900 mt-2 leading-snug">
        {task.title}
      </h3>

      {task.description && (
        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Project label */}
      {task.project && (
        <div className="flex items-center gap-1 mt-2">
          <FolderOpen className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-500 truncate">{task.project}</span>
        </div>
      )}

      {/* Tag pills */}
      {visibleTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {visibleTags.map(tag => (
            <TagBadge key={tag.id} tag={tag} size="sm" />
          ))}
          {extraTagCount > 0 && (
            <span className="text-[10px] text-gray-400 px-1 py-0.5">
              +{extraTagCount}
            </span>
          )}
        </div>
      )}

      {/* Footer metadata */}
      {(deadlineInfo || task.attachments.length > 0 || task.comments.length > 0) && (
        <div className="flex items-center gap-2 sm:gap-3 mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-gray-100 flex-wrap">
          {deadlineInfo && (
            <span
              className={`flex items-center gap-1 text-xs ${
                deadlineInfo.isOverdue
                  ? 'text-red-600 font-medium'
                  : deadlineInfo.isDueToday
                  ? 'text-amber-600 font-medium'
                  : 'text-gray-400'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              {deadlineInfo.text}
            </span>
          )}
          <div className="flex items-center gap-2 ml-auto">
            {task.attachments.length > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-gray-400">
                <Paperclip className="w-3.5 h-3.5" />
                {task.attachments.length}
              </span>
            )}
            {task.comments.length > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-gray-400">
                <MessageSquare className="w-3.5 h-3.5" />
                {task.comments.length}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
