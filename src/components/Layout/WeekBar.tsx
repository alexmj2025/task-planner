import { useMemo, useRef, useEffect } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachWeekOfInterval,
  format,
  isThisWeek,
  isSameWeek,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';
import { useState } from 'react';

export function WeekBar() {
  const { setFilter, filter } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  const weeks = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    return eachWeekOfInterval(
      { start: monthStart, end: monthEnd },
      { weekStartsOn: 0 }
    );
  }, [currentMonth]);

  // Auto-scroll to current week on mount
  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      const container = scrollRef.current;
      const el = activeRef.current;
      const left = el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2;
      container.scrollTo({ left, behavior: 'smooth' });
    }
  }, [currentMonth]);

  const isWeekActive = (weekStart: Date) => {
    // Check if filter matches this week's range
    if (filter.dateRange.start && filter.dateRange.end) {
      const filterStart = filter.dateRange.start;
      const filterEnd = filter.dateRange.end;
      const wStart = format(startOfWeek(weekStart), 'yyyy-MM-dd');
      const wEnd = format(endOfWeek(weekStart), 'yyyy-MM-dd');
      return filterStart === wStart && filterEnd === wEnd;
    }
    return false;
  };

  const handleWeekClick = (weekStart: Date) => {
    const wStart = format(startOfWeek(weekStart), 'yyyy-MM-dd');
    const wEnd = format(endOfWeek(weekStart), 'yyyy-MM-dd');

    // Toggle: if clicking the same week that's already active, clear the filter
    if (filter.dateRange.start === wStart && filter.dateRange.end === wEnd) {
      setFilter({ dateRange: { start: null, end: null } });
    } else {
      setFilter({ dateRange: { start: wStart, end: wEnd } });
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 px-2 sm:px-4 lg:px-6 py-2 shrink-0">
      <div className="flex items-center gap-2">
        {/* Month nav */}
        <button
          onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
          className="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[90px] sm:min-w-[120px] text-center">
          {format(currentMonth, 'MMM yyyy')}
        </span>

        <button
          onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
          className="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Week pills */}
        <div
          ref={scrollRef}
          className="flex gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none snap-x snap-mandatory flex-1 ml-1 sm:ml-2"
        >
          {weeks.map(weekStart => {
            const weekEnd = endOfWeek(weekStart);
            const isCurrent = isThisWeek(weekStart);
            const isActive = isWeekActive(weekStart);
            const startLabel = format(weekStart, 'MMM d');
            const endLabel = isSameWeek(weekStart, weekEnd)
              ? format(weekEnd, 'd')
              : format(weekEnd, 'MMM d');

            return (
              <button
                key={weekStart.toISOString()}
                ref={isCurrent ? activeRef : undefined}
                onClick={() => handleWeekClick(weekStart)}
                className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all snap-center shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isCurrent
                    ? 'bg-blue-100 text-blue-700 ring-1 ring-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>
                  {startLabel}–{endLabel}
                </span>
                {isCurrent && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
