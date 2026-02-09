import { format } from 'date-fns';
import type { Task } from '../../types';
import { PRIORITY_CONFIG } from '../../types';

interface CalendarDayProps {
  date: Date;
  tasks: Task[];
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  onClick: () => void;
}

export function CalendarDay({
  date,
  tasks,
  isCurrentMonth,
  isToday,
  isSelected,
  onClick,
}: CalendarDayProps) {
  return (
    <button
      onClick={onClick}
      className={`min-h-[52px] sm:min-h-[80px] lg:min-h-[90px] p-1 sm:p-2 flex flex-col text-left bg-white transition-colors ${
        !isCurrentMonth ? 'opacity-40' : ''
      } ${isSelected ? 'bg-blue-50 ring-2 ring-blue-400 ring-inset' : 'hover:bg-gray-50'} ${
        isToday ? 'ring-2 ring-blue-500 ring-inset' : ''
      }`}
    >
      <span
        className={`text-xs sm:text-sm leading-none ${
          isToday
            ? 'bg-blue-600 text-white w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center font-bold text-[10px] sm:text-sm'
            : 'text-gray-700'
        }`}
      >
        {format(date, 'd')}
      </span>

      {/* Task indicators - dots on mobile, labels on desktop */}
      {tasks.length > 0 && (
        <>
          {/* Mobile: colored dots */}
          <div className="flex flex-wrap gap-0.5 mt-1 sm:hidden">
            {tasks.slice(0, 3).map(task => (
              <div
                key={task.id}
                className={`w-1.5 h-1.5 rounded-full ${PRIORITY_CONFIG[task.priority].dot}`}
              />
            ))}
            {tasks.length > 3 && (
              <span className="text-[9px] text-gray-400 leading-none">+{tasks.length - 3}</span>
            )}
          </div>

          {/* Desktop: task title labels */}
          <div className="hidden sm:flex sm:flex-col mt-1 space-y-0.5 flex-1 min-w-0">
            {tasks.slice(0, 2).map(task => (
              <div
                key={task.id}
                className={`text-[10px] lg:text-xs px-1 lg:px-1.5 py-0.5 rounded truncate ${PRIORITY_CONFIG[task.priority].bg} ${PRIORITY_CONFIG[task.priority].text}`}
              >
                {task.title}
              </div>
            ))}
            {tasks.length > 2 && (
              <span className="text-[10px] lg:text-xs text-gray-400 pl-1">
                +{tasks.length - 2} more
              </span>
            )}
          </div>
        </>
      )}
    </button>
  );
}
