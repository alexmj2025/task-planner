// ---- Enums and Literal Types ----

export type TaskStatus = 'todo' | 'in-progress' | 'in-review' | 'done';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export type ViewMode = 'board' | 'calendar';

export type SortField = 'priority' | 'deadline' | 'createdAt' | 'title';

export type SortDirection = 'asc' | 'desc';

export type TagColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'gray';

// ---- Core Data Models ----

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  addedAt: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface Tag {
  id: string;
  name: string;
  color: TagColor;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  project: string | null;
  tagIds: string[];
  attachments: Attachment[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

// ---- UI State Types ----

export interface FilterState {
  priorities: TaskPriority[];
  dateRange: {
    start: string | null;
    end: string | null;
  };
  searchQuery: string;
  projects: string[];
  tags: string[];
}

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

// ---- Column Configuration ----

export interface ColumnConfig {
  id: TaskStatus;
  title: string;
  color: string;
  bgLight: string;
}

// ---- Context State ----

export interface TaskState {
  tasks: Task[];
  tags: Tag[];
  filter: FilterState;
  sort: SortState;
  viewMode: ViewMode;
  selectedTaskId: string | null;
  isModalOpen: boolean;
  editingTask: Task | null;
  isLoading: boolean;
  syncError: string | null;
}

// ---- Reducer Action Types ----

export type TaskAction =
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'MOVE_TASK'; payload: { taskId: string; newStatus: TaskStatus } }
  | { type: 'REORDER_TASKS'; payload: { status: TaskStatus; taskIds: string[] } }
  | { type: 'ADD_COMMENT'; payload: { taskId: string; text: string } }
  | { type: 'DELETE_COMMENT'; payload: { taskId: string; commentId: string } }
  | { type: 'ADD_ATTACHMENT'; payload: { taskId: string; attachment: Omit<Attachment, 'id' | 'addedAt'> } }
  | { type: 'REMOVE_ATTACHMENT'; payload: { taskId: string; attachmentId: string } }
  | { type: 'LOAD_TASKS'; payload: Task[] }
  | { type: 'SET_FILTER'; payload: Partial<FilterState> }
  | { type: 'SET_SORT'; payload: SortState }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'OPEN_MODAL'; payload: { task: Task | null } }
  | { type: 'CLOSE_MODAL' }
  | { type: 'SET_TAGS'; payload: Tag[] }
  | { type: 'ADD_TAG'; payload: Omit<Tag, 'id'> }
  | { type: 'DELETE_TAG'; payload: { tagId: string } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SYNC_ERROR'; payload: string | null }
  | { type: 'LOAD_STATE'; payload: { tasks: Task[]; tags: Tag[] } };

// ---- Constants ----

export const COLUMNS: ColumnConfig[] = [
  { id: 'todo', title: 'To Do', color: 'bg-gray-500', bgLight: 'bg-gray-100' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500', bgLight: 'bg-blue-50' },
  { id: 'in-review', title: 'In Review', color: 'bg-amber-500', bgLight: 'bg-amber-50' },
  { id: 'done', title: 'Done', color: 'bg-emerald-500', bgLight: 'bg-emerald-50' },
];

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; bg: string; text: string; dot: string }> = {
  urgent: { label: 'Urgent', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  high: { label: 'High', bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  medium: { label: 'Medium', bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  low: { label: 'Low', bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
};

export const TAG_COLORS: TagColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'gray'];

export const TAG_COLOR_CONFIG: Record<TagColor, { bg: string; text: string; dot: string; ring: string }> = {
  red: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', ring: 'ring-red-200' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', ring: 'ring-orange-200' },
  yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', ring: 'ring-yellow-200' },
  green: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', ring: 'ring-green-200' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', ring: 'ring-blue-200' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500', ring: 'ring-purple-200' },
  pink: { bg: 'bg-pink-100', text: 'text-pink-700', dot: 'bg-pink-500', ring: 'ring-pink-200' },
  gray: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', ring: 'ring-gray-200' },
};
