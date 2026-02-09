import { createContext, useContext, useReducer, useEffect, useRef, useCallback, type ReactNode } from 'react';
import type { Task, Tag, TaskState, TaskAction, FilterState, SortState } from '../types';
import { generateId } from '../utils/helpers';
import { storage } from '../utils/storage';
import { isSupabaseConfigured } from '../lib/supabase';
import { taskService } from '../services/taskService';
import { tagService } from '../services/tagService';

const initialFilter: FilterState = {
  priorities: [],
  dateRange: { start: null, end: null },
  searchQuery: '',
  projects: [],
  tags: [],
};

const initialSort: SortState = {
  field: 'priority',
  direction: 'asc',
};

const initialState: TaskState = {
  tasks: [],
  tags: [],
  filter: initialFilter,
  sort: initialSort,
  viewMode: 'board',
  selectedTaskId: null,
  isModalOpen: false,
  editingTask: null,
  isLoading: false,
  syncError: null,
};

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'ADD_TASK': {
      const now = new Date().toISOString();
      const newTask: Task = {
        ...action.payload,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      return { ...state, tasks: [...state.tasks, newTask] };
    }

    case 'UPDATE_TASK': {
      const { id, updates } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === id
            ? { ...t, ...updates, updatedAt: new Date().toISOString() }
            : t
        ),
      };
    }

    case 'DELETE_TASK': {
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload.id),
      };
    }

    case 'MOVE_TASK': {
      const { taskId, newStatus } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? { ...t, status: newStatus, updatedAt: new Date().toISOString() }
            : t
        ),
      };
    }

    case 'REORDER_TASKS': {
      const { status, taskIds } = action.payload;
      const otherTasks = state.tasks.filter(t => t.status !== status);
      const reorderedTasks = taskIds
        .map(id => state.tasks.find(t => t.id === id))
        .filter((t): t is Task => t !== undefined);
      return { ...state, tasks: [...otherTasks, ...reorderedTasks] };
    }

    case 'ADD_COMMENT': {
      const { taskId, text } = action.payload;
      const now = new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  { id: generateId(), text, createdAt: now, updatedAt: null },
                ],
                updatedAt: now,
              }
            : t
        ),
      };
    }

    case 'DELETE_COMMENT': {
      const { taskId, commentId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? {
                ...t,
                comments: t.comments.filter(c => c.id !== commentId),
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      };
    }

    case 'ADD_ATTACHMENT': {
      const { taskId, attachment } = action.payload;
      const now = new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? {
                ...t,
                attachments: [
                  ...t.attachments,
                  { ...attachment, id: generateId(), addedAt: now },
                ],
                updatedAt: now,
              }
            : t
        ),
      };
    }

    case 'REMOVE_ATTACHMENT': {
      const { taskId, attachmentId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? {
                ...t,
                attachments: t.attachments.filter(a => a.id !== attachmentId),
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      };
    }

    case 'LOAD_TASKS': {
      return { ...state, tasks: action.payload };
    }

    case 'SET_FILTER': {
      return { ...state, filter: { ...state.filter, ...action.payload } };
    }

    case 'SET_SORT': {
      return { ...state, sort: action.payload };
    }

    case 'SET_VIEW_MODE': {
      return { ...state, viewMode: action.payload };
    }

    case 'OPEN_MODAL': {
      return {
        ...state,
        isModalOpen: true,
        editingTask: action.payload.task,
      };
    }

    case 'CLOSE_MODAL': {
      return { ...state, isModalOpen: false, editingTask: null };
    }

    // --- New actions for tags/projects ---

    case 'SET_TAGS': {
      return { ...state, tags: action.payload };
    }

    case 'ADD_TAG': {
      const newTag: Tag = {
        ...action.payload,
        id: generateId(),
      };
      return { ...state, tags: [...state.tags, newTag] };
    }

    case 'DELETE_TAG': {
      const { tagId } = action.payload;
      return {
        ...state,
        tags: state.tags.filter(t => t.id !== tagId),
        // Also remove this tag from all tasks
        tasks: state.tasks.map(t => ({
          ...t,
          tagIds: t.tagIds.filter(id => id !== tagId),
        })),
      };
    }

    case 'SET_LOADING': {
      return { ...state, isLoading: action.payload };
    }

    case 'SET_SYNC_ERROR': {
      return { ...state, syncError: action.payload };
    }

    case 'LOAD_STATE': {
      return {
        ...state,
        tasks: action.payload.tasks,
        tags: action.payload.tags,
      };
    }

    default:
      return state;
  }
}

interface TaskContextValue {
  state: TaskState;
  dispatch: React.Dispatch<TaskAction>;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const prevTasksRef = useRef<Task[]>([]);
  const prevTagsRef = useRef<Tag[]>([]);
  const initialLoadDone = useRef(false);

  // Async Supabase sync helper — fire-and-forget with error capture
  const syncToSupabase = useCallback(async (
    prevTasks: Task[],
    nextTasks: Task[],
    prevTags: Tag[],
    nextTags: Tag[],
  ) => {
    if (!isSupabaseConfigured()) return;

    try {
      // Detect added tasks
      const prevIds = new Set(prevTasks.map(t => t.id));
      const nextIds = new Set(nextTasks.map(t => t.id));

      for (const task of nextTasks) {
        if (!prevIds.has(task.id)) {
          await taskService.create(task);
        }
      }

      // Detect deleted tasks
      for (const task of prevTasks) {
        if (!nextIds.has(task.id)) {
          await taskService.delete(task.id);
        }
      }

      // Detect updated tasks
      for (const task of nextTasks) {
        if (prevIds.has(task.id)) {
          const prevTask = prevTasks.find(t => t.id === task.id);
          if (prevTask && prevTask.updatedAt !== task.updatedAt) {
            await taskService.update(task);
          }
        }
      }

      // Detect added tags
      const prevTagIds = new Set(prevTags.map(t => t.id));
      const nextTagIds = new Set(nextTags.map(t => t.id));

      for (const tag of nextTags) {
        if (!prevTagIds.has(tag.id)) {
          await tagService.create(tag);
        }
      }

      // Detect deleted tags
      for (const tag of prevTags) {
        if (!nextTagIds.has(tag.id)) {
          await tagService.delete(tag.id);
        }
      }

      dispatch({ type: 'SET_SYNC_ERROR', payload: null });
    } catch (err) {
      console.error('Supabase sync error:', err);
      dispatch({ type: 'SET_SYNC_ERROR', payload: 'Failed to sync with database' });
    }
  }, []);

  // Load from localStorage first, then try Supabase
  useEffect(() => {
    async function loadData() {
      // Always load from localStorage as a quick baseline
      const local = storage.load();
      if (local.tasks.length > 0 || local.tags.length > 0) {
        dispatch({ type: 'LOAD_STATE', payload: local });
        prevTasksRef.current = local.tasks;
        prevTagsRef.current = local.tags;
      }

      // Then try to load from Supabase (takes priority if available)
      if (isSupabaseConfigured()) {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
          const [tasks, tags] = await Promise.all([
            taskService.fetchAll(),
            tagService.fetchAll(),
          ]);

          if (tasks.length > 0 || tags.length > 0) {
            // Supabase has data → use it
            dispatch({ type: 'LOAD_STATE', payload: { tasks, tags } });
            prevTasksRef.current = tasks;
            prevTagsRef.current = tags;
          } else if (local.tasks.length > 0) {
            // Supabase empty but localStorage has data → migrate
            for (const tag of local.tags) {
              await tagService.create(tag);
            }
            for (const task of local.tasks) {
              await taskService.create(task);
            }
          }

          dispatch({ type: 'SET_SYNC_ERROR', payload: null });
        } catch (err) {
          console.error('Supabase initial load failed:', err);
          dispatch({ type: 'SET_SYNC_ERROR', payload: 'Using offline mode' });
        }
        dispatch({ type: 'SET_LOADING', payload: false });
      }

      initialLoadDone.current = true;
    }
    loadData();
  }, []);

  // Save to localStorage + async Supabase on state changes
  useEffect(() => {
    if (!initialLoadDone.current) return;

    // Always save to localStorage (sync, immediate)
    storage.save(state.tasks, state.tags);

    // Async Supabase sync
    syncToSupabase(
      prevTasksRef.current,
      state.tasks,
      prevTagsRef.current,
      state.tags,
    );

    prevTasksRef.current = state.tasks;
    prevTagsRef.current = state.tags;
  }, [state.tasks, state.tags, syncToSupabase]);

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
}
