/**
 * UI Component Contracts - Defines props and behavior for React components
 */

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Props for individual task item component
export interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (id: string, newText: string) => void; // Optional for future enhancement
}

// Props for task list component
export interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  error?: string | null;
}

// Props for task input/creation component
export interface TaskInputProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}

// Props for main todo app component
export interface TodoAppProps {
  initialTasks?: Task[];
}

// Filter and sort options
export type TaskFilter = 'all' | 'active' | 'completed';
export type TaskSort = 'created' | 'updated' | 'alphabetical';

export interface TaskFiltersProps {
  currentFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  taskCounts: {
    total: number;
    active: number;
    completed: number;
  };
}

// Component states and loading indicators
export interface ComponentState {
  loading: boolean;
  error: string | null;
  dirty: boolean; // Has unsaved changes
}

// Event handlers contract
export interface TaskEventHandlers {
  onTaskCreate: (text: string) => Promise<void>;
  onTaskToggle: (id: string) => Promise<void>;
  onTaskDelete: (id: string) => Promise<void>;
  onTaskEdit?: (id: string, newText: string) => Promise<void>;
}

// Validation contracts
export interface TaskValidation {
  validateTaskText: (text: string) => { isValid: boolean; error?: string };
  validateTaskId: (id: string) => boolean;
}

// Accessibility contracts
export interface A11yProps {
  ariaLabel?: string;
  ariaDescribedBy?: string;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (event: React.KeyboardEvent) => void;
}

// Combined task item props with accessibility
export interface AccessibleTaskItemProps extends TaskItemProps, A11yProps {
  index?: number; // For screen reader position announcements
}

// Toast/notification contracts
export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

export interface ToastContextContract {
  showToast: (message: Omit<ToastMessage, 'id'>) => void;
  hideToast: (id: string) => void;
  toasts: ToastMessage[];
}