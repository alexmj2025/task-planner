import { useState, useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, CalendarDays, X } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';
import { CalendarDay } from './CalendarDay';
import { PriorityBadge } from '../Task/PriorityBadge';
import { formatRelativeDeadline } from '../../utils/helpers';
import type { Task } from '../../types';

const WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEKDAYS_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView() {
  const { tasksByDate, openModal } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const selectedDateTasks: Task[] = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    return tasksByDate[dateKey] ?? [];
  }, [selectedDate, tasksByDate]);

  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-5xl mx-auto">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <button
          onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-blue-600 hidden sm:block" />
          <h2 className="text-base sm:text-xl font-semibold text-gray-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
        </div>
        <button
          onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Calendar grid */}
        <div className="flex-1 min-w-0">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS_FULL.map((day, i) => (
              <div
                key={day + i}
                className="text-center text-xs font-semibold text-gray-500 py-2 uppercase tracking-wider"
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{WEEKDAYS_SHORT[i]}</span>
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-xl overflow-hidden border border-gray-200">
            {calendarDays.map(day => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const dayTasks = tasksByDate[dateKey] ?? [];
              return (
                <CalendarDay
                  key={dateKey}
                  date={day}
                  tasks={dayTasks}
                  isCurrentMonth={isSameMonth(day, currentMonth)}
                  isToday={isToday(day)}
                  isSelected={selectedDate ? isSameDay(day, selectedDate) : false}
                  onClick={() => setSelectedDate(day)}
                />
              );
            })}
          </div>
        </div>

        {/* Selected date panel */}
        {selectedDate && (
          <div className="w-full lg:w-72 shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900">
                  {format(selectedDate, 'EEEE')}
                </h3>
                <button
                  onClick={() => setSelectedDate(null)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 lg:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                {format(selectedDate, 'MMMM d, yyyy')}
              </p>

              {selectedDateTasks.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">
                  No tasks due this day
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDateTasks.map(task => (
                    <button
                      key={task.id}
                      onClick={() => openModal(task)}
                      className="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <PriorityBadge priority={task.priority} />
                        <span className="text-xs text-gray-400 capitalize">
                          {task.status.replace('-', ' ')}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {task.title}
                      </p>
                      {task.deadline && (
                        <p className={`text-xs mt-1 ${
                          formatRelativeDeadline(task.deadline).isOverdue
                            ? 'text-red-500'
                            : 'text-gray-400'
                        }`}>
                          {formatRelativeDeadline(task.deadline).text}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
