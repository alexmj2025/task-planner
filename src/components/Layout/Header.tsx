import { useState } from 'react';
import { Search, Columns3, CalendarDays, Plus, LayoutDashboard, SlidersHorizontal, X } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const { viewMode, setViewMode, filter, setFilter, openModal, totalTasks, completedTasks } = useTasks();
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  return (
    <header className="border-b border-gray-200 bg-white shrink-0">
      {/* Main header row */}
      <div className="h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Filter toggle + Logo */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 lg:hidden shrink-0"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>

          <div className="p-1.5 bg-blue-600 rounded-lg hidden sm:block shrink-0">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight truncate">Task Planner</h1>
            <p className="text-xs text-gray-400 hidden sm:block">
              {completedTasks}/{totalTasks} completed
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Desktop search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={filter.searchQuery}
              onChange={e => setFilter({ searchQuery: e.target.value })}
              className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm w-48 lg:w-56 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-gray-50 placeholder:text-gray-400"
            />
          </div>

          {/* Mobile search toggle */}
          <button
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className={`p-2 rounded-lg md:hidden transition-colors ${
              showMobileSearch ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <Search className="w-5 h-5" />
          </button>

          {/* View toggle */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'board'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Columns3 className="w-4 h-4" />
              <span className="hidden md:inline">Board</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span className="hidden md:inline">Calendar</span>
            </button>
          </div>

          {/* Add task */}
          <button
            onClick={() => openModal()}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </div>
      </div>

      {/* Mobile search bar (expandable) */}
      {showMobileSearch && (
        <div className="px-3 pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={filter.searchQuery}
              onChange={e => setFilter({ searchQuery: e.target.value })}
              autoFocus
              className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-gray-50 placeholder:text-gray-400"
            />
            {filter.searchQuery && (
              <button
                onClick={() => setFilter({ searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
