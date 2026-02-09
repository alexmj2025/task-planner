import { useState } from 'react';
import { Filter, ArrowUpDown, ChevronDown, ChevronRight, X, FolderOpen, Tag } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';
import type { TaskPriority, SortField, SortDirection } from '../../types';
import { PRIORITY_CONFIG, TAG_COLOR_CONFIG } from '../../types';

const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];
const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: 'priority', label: 'Priority' },
  { field: 'deadline', label: 'Deadline' },
  { field: 'createdAt', label: 'Created' },
  { field: 'title', label: 'Title' },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

function SidebarContent() {
  const { filter, sort, setFilter, setSort, uniqueProjects, tags } = useTasks();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [sortOpen, setSortOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [tagsOpen, setTagsOpen] = useState(true);

  const togglePriority = (priority: TaskPriority) => {
    const current = filter.priorities;
    const next = current.includes(priority)
      ? current.filter(p => p !== priority)
      : [...current, priority];
    setFilter({ priorities: next });
  };

  const toggleProject = (project: string) => {
    const current = filter.projects;
    const next = current.includes(project)
      ? current.filter(p => p !== project)
      : [...current, project];
    setFilter({ projects: next });
  };

  const toggleTagFilter = (tagId: string) => {
    const current = filter.tags;
    const next = current.includes(tagId)
      ? current.filter(t => t !== tagId)
      : [...current, tagId];
    setFilter({ tags: next });
  };

  const hasActiveFilters =
    filter.priorities.length > 0 ||
    filter.dateRange.start ||
    filter.dateRange.end ||
    filter.projects.length > 0 ||
    filter.tags.length > 0;

  const clearFilters = () => {
    setFilter({
      priorities: [],
      dateRange: { start: null, end: null },
      projects: [],
      tags: [],
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Filters Section */}
      <div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 mb-3"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-blue-500" />
            )}
          </div>
          {filtersOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {filtersOpen && (
          <div className="space-y-3">
            {/* Priority filter */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Priority</p>
              <div className="space-y-1">
                {PRIORITIES.map(priority => {
                  const config = PRIORITY_CONFIG[priority];
                  const isActive = filter.priorities.includes(priority);
                  return (
                    <button
                      key={priority}
                      onClick={() => togglePriority(priority)}
                      className={`flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? `${config.bg} ${config.text} font-medium`
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                      {config.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date range */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Deadline Range</p>
              <div className="space-y-2">
                <input
                  type="date"
                  value={filter.dateRange.start ?? ''}
                  onChange={e => setFilter({ dateRange: { ...filter.dateRange, start: e.target.value || null } })}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  placeholder="From"
                />
                <input
                  type="date"
                  value={filter.dateRange.end ?? ''}
                  onChange={e => setFilter({ dateRange: { ...filter.dateRange, end: e.target.value || null } })}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  placeholder="To"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-3 h-3" />
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Projects Section */}
      {uniqueProjects.length > 0 && (
        <div>
          <button
            onClick={() => setProjectsOpen(!projectsOpen)}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 mb-3"
          >
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              <span>Projects</span>
              {filter.projects.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-blue-500" />
              )}
            </div>
            {projectsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {projectsOpen && (
            <div className="space-y-1">
              {uniqueProjects.map(project => {
                const isActive = filter.projects.includes(project);
                return (
                  <button
                    key={project}
                    onClick={() => toggleProject(project)}
                    className={`flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{project}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tags Section */}
      {tags.length > 0 && (
        <div>
          <button
            onClick={() => setTagsOpen(!tagsOpen)}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 mb-3"
          >
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              <span>Tags</span>
              {filter.tags.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-blue-500" />
              )}
            </div>
            {tagsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {tagsOpen && (
            <div className="space-y-1">
              {tags.map(tag => {
                const config = TAG_COLOR_CONFIG[tag.color];
                const isActive = filter.tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => toggleTagFilter(tag.id)}
                    className={`flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? `${config.bg} ${config.text} font-medium`
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
                    <span className="truncate">{tag.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sort Section */}
      <div>
        <button
          onClick={() => setSortOpen(!sortOpen)}
          className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 mb-3"
        >
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4" />
            <span>Sort</span>
          </div>
          {sortOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {sortOpen && (
          <div className="space-y-1">
            {SORT_OPTIONS.map(option => (
              <button
                key={option.field}
                onClick={() => {
                  const newDirection: SortDirection =
                    sort.field === option.field && sort.direction === 'asc' ? 'desc' : 'asc';
                  setSort({ field: option.field, direction: newDirection });
                }}
                className={`flex items-center justify-between w-full px-2.5 py-2 rounded-lg text-sm transition-colors ${
                  sort.field === option.field
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{option.label}</span>
                {sort.field === option.field && (
                  <span className="text-xs">{sort.direction === 'asc' ? '↑' : '↓'}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="w-60 border-r border-gray-200 bg-white p-4 shrink-0 hidden lg:flex lg:flex-col overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile/Tablet drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl z-50 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Filters & Sort</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <SidebarContent />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
