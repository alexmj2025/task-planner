import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { TaskCard } from '../Task/TaskCard';
import { EmptyState } from '../Common/EmptyState';
import type { Task, ColumnConfig } from '../../types';

interface ColumnProps {
  config: ColumnConfig;
  tasks: Task[];
  onAddTask: () => void;
}

export function Column({ config, tasks, onAddTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: config.id });
  const taskIds = useMemo(() => tasks.map(t => t.id), [tasks]);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl transition-colors snap-center
        w-[85vw] min-w-[85vw] sm:w-[280px] sm:min-w-[280px] shrink-0
        ${isOver ? 'bg-blue-50/50 ring-2 ring-blue-200' : 'bg-gray-50/80'}
      `}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
          <h2 className="font-semibold text-sm text-gray-700">{config.title}</h2>
          <span className="text-xs bg-gray-200/80 text-gray-500 rounded-full px-2 py-0.5 font-medium">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="p-1.5 rounded-md hover:bg-gray-200/60 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Task list */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2.5 px-2.5 sm:px-3 pb-3 flex-1 min-h-[120px] sm:min-h-[200px]">
          {tasks.length === 0 ? (
            <EmptyState message="Drop tasks here" />
          ) : (
            tasks.map(task => <TaskCard key={task.id} task={task} />)
          )}
        </div>
      </SortableContext>
    </div>
  );
}
