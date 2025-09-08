/**
 * Todo Service Contract - Defines the interface for task operations
 * This represents the client-side service layer that manages tasks
 */

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskRequest {
  text: string;
}

export interface UpdateTaskRequest {
  text?: string;
  completed?: boolean;
}

export interface TaskServiceContract {
  // Load all tasks from storage
  getTasks(): Promise<Task[]>;
  
  // Create a new task
  createTask(request: CreateTaskRequest): Promise<Task>;
  
  // Update an existing task
  updateTask(id: string, request: UpdateTaskRequest): Promise<Task>;
  
  // Delete a task
  deleteTask(id: string): Promise<void>;
  
  // Toggle task completion status
  toggleTask(id: string): Promise<Task>;
  
  // Check if storage is available
  isStorageAvailable(): boolean;
}

export interface StorageContract {
  // Raw storage operations
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}

export interface TaskServiceErrors {
  TaskNotFound: new (id: string) => Error;
  InvalidTaskText: new (text: string) => Error;
  StorageUnavailable: new () => Error;
  QuotaExceeded: new () => Error;
}

// Error types for task operations
export class TaskNotFoundError extends Error {
  constructor(id: string) {
    super(`Task with id ${id} not found`);
    this.name = 'TaskNotFoundError';
  }
}

export class InvalidTaskTextError extends Error {
  constructor(text: string) {
    super(`Invalid task text: "${text}". Text must be non-empty and under 500 characters.`);
    this.name = 'InvalidTaskTextError';
  }
}

export class StorageUnavailableError extends Error {
  constructor() {
    super('Local storage is not available');
    this.name = 'StorageUnavailableError';
  }
}

export class QuotaExceededError extends Error {
  constructor() {
    super('Storage quota exceeded. Please delete some tasks.');
    this.name = 'QuotaExceededError';
  }
}