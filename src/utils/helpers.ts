import { v4 as uuidv4 } from 'uuid';
import { format, parseISO, isAfter, isBefore, isToday, isPast } from 'date-fns';
import type { Task, FilterState, SortState } from '../types';
import { PRIORITY_ORDER } from '../types';

export function generateId(): string {
  return uuidv4();
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatDateTime(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy h:mm a');
}

export function formatRelativeDeadline(dateStr: string): { text: string; isOverdue: boolean; isDueToday: boolean } {
  const date = parseISO(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isToday(date)) {
    return { text: 'Due today', isOverdue: false, isDueToday: true };
  }

  if (isPast(date)) {
    return { text: `Overdue · ${format(date, 'MMM d')}`, isOverdue: true, isDueToday: false };
  }

  return { text: format(date, 'MMM d'), isOverdue: false, isDueToday: false };
}

export function applyFilters(tasks: Task[], filter: FilterState): Task[] {
  let filtered = [...tasks];

  // Priority filter
  if (filter.priorities.length > 0) {
    filtered = filtered.filter(t => filter.priorities.includes(t.priority));
  }

  // Date range filter
  if (filter.dateRange.start) {
    const start = parseISO(filter.dateRange.start);
    filtered = filtered.filter(t => {
      if (!t.deadline) return false;
      return !isBefore(parseISO(t.deadline), start);
    });
  }
  if (filter.dateRange.end) {
    const end = parseISO(filter.dateRange.end);
    filtered = filtered.filter(t => {
      if (!t.deadline) return false;
      return !isAfter(parseISO(t.deadline), end);
    });
  }

  // Project filter
  if (filter.projects.length > 0) {
    filtered = filtered.filter(t =>
      t.project !== null && filter.projects.includes(t.project)
    );
  }

  // Tag filter
  if (filter.tags.length > 0) {
    filtered = filtered.filter(t =>
      filter.tags.some(tagId => t.tagIds.includes(tagId))
    );
  }

  // Search query
  if (filter.searchQuery.trim()) {
    const query = filter.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      t =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        (t.project && t.project.toLowerCase().includes(query))
    );
  }

  return filtered;
}

export function applySorting(tasks: Task[], sort: SortState): Task[] {
  const sorted = [...tasks];
  const dir = sort.direction === 'asc' ? 1 : -1;

  sorted.sort((a, b) => {
    switch (sort.field) {
      case 'priority':
        return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * dir;
      case 'deadline': {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return (new Date(a.deadline).getTime() - new Date(b.deadline).getTime()) * dir;
      }
      case 'createdAt':
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      case 'title':
        return a.title.localeCompare(b.title) * dir;
      default:
        return 0;
    }
  });

  return sorted;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getStorageUsage(): { used: number; percentage: number } {
  let used = 0;
  for (const key in localStorage) {
    if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
      const value = localStorage.getItem(key);
      if (value) used += value.length * 2; // UTF-16
    }
  }
  const total = 5 * 1024 * 1024; // ~5MB typical limit
  return { used, percentage: Math.round((used / total) * 100) };
}
