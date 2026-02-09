import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { useTaskContext } from '../context/TaskContext';
import { applyFilters, applySorting } from '../utils/helpers';
import type { Task, TagColor, TaskStatus, Attachment, ViewMode, SortState, FilterState } from '../types';

export function useTasks() {
  const { state, dispatch } = useTaskContext();

  const tasksByStatus = useMemo(() => {
    const filtered = applyFilters(state.tasks, state.filter);
    const sorted = applySorting(filtered, state.sort);
    return {
      'todo': sorted.filter(t => t.status === 'todo'),
      'in-progress': sorted.filter(t => t.status === 'in-progress'),
      'in-review': sorted.filter(t => t.status === 'in-review'),
      'done': sorted.filter(t => t.status === 'done'),
    };
  }, [state.tasks, state.filter, state.sort]);

  const tasksByDate = useMemo(() => {
    return state.tasks
      .filter(t => t.deadline !== null)
      .reduce((acc, task) => {
        const dateKey = format(parseISO(task.deadline!), 'yyyy-MM-dd');
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(task);
        return acc;
      }, {} as Record<string, Task[]>);
  }, [state.tasks]);

  // Unique project names from all tasks
  const uniqueProjects = useMemo(() => {
    const projects = new Set<string>();
    state.tasks.forEach(t => {
      if (t.project) projects.add(t.project);
    });
    return Array.from(projects).sort();
  }, [state.tasks]);

  const allTags = state.tags;

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter(t => t.status === 'done').length;

  // Action creators
  const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) =>
    dispatch({ type: 'ADD_TASK', payload: task });

  const updateTask = (id: string, updates: Partial<Task>) =>
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });

  const deleteTask = (id: string) =>
    dispatch({ type: 'DELETE_TASK', payload: { id } });

  const moveTask = (taskId: string, newStatus: TaskStatus) =>
    dispatch({ type: 'MOVE_TASK', payload: { taskId, newStatus } });

  const reorderTasks = (status: TaskStatus, taskIds: string[]) =>
    dispatch({ type: 'REORDER_TASKS', payload: { status, taskIds } });

  const addComment = (taskId: string, text: string) =>
    dispatch({ type: 'ADD_COMMENT', payload: { taskId, text } });

  const deleteComment = (taskId: string, commentId: string) =>
    dispatch({ type: 'DELETE_COMMENT', payload: { taskId, commentId } });

  const addAttachment = (taskId: string, attachment: Omit<Attachment, 'id' | 'addedAt'>) =>
    dispatch({ type: 'ADD_ATTACHMENT', payload: { taskId, attachment } });

  const removeAttachment = (taskId: string, attachmentId: string) =>
    dispatch({ type: 'REMOVE_ATTACHMENT', payload: { taskId, attachmentId } });

  const setFilter = (filter: Partial<FilterState>) =>
    dispatch({ type: 'SET_FILTER', payload: filter });

  const setSort = (sort: SortState) =>
    dispatch({ type: 'SET_SORT', payload: sort });

  const setViewMode = (mode: ViewMode) =>
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });

  const openModal = (task: Task | null = null) =>
    dispatch({ type: 'OPEN_MODAL', payload: { task } });

  const closeModal = () =>
    dispatch({ type: 'CLOSE_MODAL' });

  const getTaskById = (id: string) => state.tasks.find(t => t.id === id);

  // Tag actions
  const addTag = (name: string, color: TagColor) =>
    dispatch({ type: 'ADD_TAG', payload: { name, color } });

  const deleteTag = (tagId: string) =>
    dispatch({ type: 'DELETE_TAG', payload: { tagId } });

  return {
    tasks: state.tasks,
    tags: allTags,
    filter: state.filter,
    sort: state.sort,
    viewMode: state.viewMode,
    isModalOpen: state.isModalOpen,
    editingTask: state.editingTask,
    isLoading: state.isLoading,
    syncError: state.syncError,
    tasksByStatus,
    tasksByDate,
    uniqueProjects,
    totalTasks,
    completedTasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    addComment,
    deleteComment,
    addAttachment,
    removeAttachment,
    setFilter,
    setSort,
    setViewMode,
    openModal,
    closeModal,
    getTaskById,
    addTag,
    deleteTag,
  };
}
