/**
 * TaskService implementation - Main service layer for todo operations
 * Implements the TaskServiceContract with full CRUD operations and error handling
 */

import type { Task, CreateTaskRequest, UpdateTaskRequest, TaskServiceContract } from './types';
import { 
  TaskNotFoundError, 
  InvalidTaskTextError, 
  StorageUnavailableError, 
  QuotaExceededError 
} from '../../../specs/001-todo/contracts/todo-service';
import { validateTaskText, storedTaskToTask, taskToStoredTask } from './validation';
import { TaskStorage } from './storage';

/**
 * Generate a UUID v4
 */
function generateUUID(): string {
  // Use crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback implementation for older environments
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * TaskService implementation
 */
export class TaskService implements TaskServiceContract {
  private storage: TaskStorage;

  constructor(storage?: TaskStorage) {
    this.storage = storage || new TaskStorage();
  }

  /**
   * Load all tasks from storage
   */
  async getTasks(): Promise<Task[]> {
    try {
      const storedTasks = await this.storage.loadTasks();
      const tasks = storedTasks.map(storedTaskToTask);
      
      // Sort by createdAt ascending (oldest first) as per contract tests
      return tasks.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      
      // For any other error, return empty array (graceful degradation)
      return [];
    }
  }

  /**
   * Create a new task
   */
  async createTask(request: CreateTaskRequest): Promise<Task> {
    // Validate input
    validateTaskText(request.text);

    const now = new Date();
    const task: Task = {
      id: generateUUID(),
      text: request.text.trim(),
      completed: false,
      createdAt: now,
      updatedAt: now
    };

    try {
      const storedTask = taskToStoredTask(task);
      await this.storage.addTask(storedTask);
      return task;
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      throw new StorageUnavailableError();
    }
  }

  /**
   * Update an existing task
   */
  async updateTask(id: string, request: UpdateTaskRequest): Promise<Task> {
    // Find the existing task
    const storedTask = await this.storage.findTask(id);
    if (!storedTask) {
      throw new TaskNotFoundError(id);
    }

    const existingTask = storedTaskToTask(storedTask);
    
    // Create updated task
    const updatedTask: Task = {
      ...existingTask,
      updatedAt: new Date()
    };

    // Apply updates if provided
    if (request.text !== undefined) {
      validateTaskText(request.text);
      updatedTask.text = request.text.trim();
    }

    if (request.completed !== undefined) {
      updatedTask.completed = request.completed;
    }

    try {
      const updatedStoredTask = taskToStoredTask(updatedTask);
      await this.storage.updateTask(id, updatedStoredTask);
      return updatedTask;
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      
      // Re-check if task still exists (could have been deleted by another process)
      const recheckTask = await this.storage.findTask(id);
      if (!recheckTask) {
        throw new TaskNotFoundError(id);
      }
      
      throw new StorageUnavailableError();
    }
  }

  /**
   * Delete a task
   */
  async deleteTask(id: string): Promise<void> {
    try {
      await this.storage.deleteTask(id);
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      
      // Check if the error is because task doesn't exist
      const task = await this.storage.findTask(id);
      if (!task) {
        throw new TaskNotFoundError(id);
      }
      
      throw new StorageUnavailableError();
    }
  }

  /**
   * Toggle task completion status
   */
  async toggleTask(id: string): Promise<Task> {
    const storedTask = await this.storage.findTask(id);
    if (!storedTask) {
      throw new TaskNotFoundError(id);
    }

    const task = storedTaskToTask(storedTask);
    const toggledTask: Task = {
      ...task,
      completed: !task.completed,
      updatedAt: new Date()
    };

    try {
      const updatedStoredTask = taskToStoredTask(toggledTask);
      await this.storage.updateTask(id, updatedStoredTask);
      return toggledTask;
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      
      // Re-check if task still exists
      const recheckTask = await this.storage.findTask(id);
      if (!recheckTask) {
        throw new TaskNotFoundError(id);
      }
      
      throw new StorageUnavailableError();
    }
  }

  /**
   * Check if storage is available
   */
  isStorageAvailable(): boolean {
    return this.storage.isStorageAvailable();
  }
}

/**
 * Default service instance
 */
export const taskService = new TaskService();