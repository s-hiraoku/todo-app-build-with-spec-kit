/**
 * Storage layer for the todo-lib library
 * Handles localStorage operations with error handling and data validation
 */

import type { StoredTask, StorageContract } from './types';
import { StorageUnavailableError, QuotaExceededError } from '../../../specs/001-todo/contracts/todo-service';
import { validateStoredTask, filterValidStoredTasks } from './validation';

/**
 * localStorage key for storing todo data
 */
const STORAGE_KEY = 'todos';

/**
 * Storage implementation using browser localStorage
 */
export class LocalStorage implements StorageContract {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      throw new StorageUnavailableError();
    }
  }

  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      if ((error instanceof DOMException && error.name === 'QuotaExceededError') || 
          (error instanceof Error && error.name === 'QuotaExceededError')) {
        throw new QuotaExceededError();
      }
      throw new StorageUnavailableError();
    }
  }

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      throw new StorageUnavailableError();
    }
  }

  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      throw new StorageUnavailableError();
    }
  }
}

/**
 * Task storage service that handles CRUD operations
 */
export class TaskStorage {
  private storage: StorageContract;

  constructor(storage: StorageContract = new LocalStorage()) {
    this.storage = storage;
  }

  /**
   * Check if storage is available
   */
  isStorageAvailable(): boolean {
    try {
      // Test storage by trying to write and read a test value
      const testKey = '__todo_storage_test__';
      const testValue = 'test';
      
      this.storage.setItem(testKey, testValue);
      const retrieved = this.storage.getItem(testKey);
      this.storage.removeItem(testKey);
      
      return retrieved === testValue;
    } catch {
      return false;
    }
  }

  /**
   * Load all tasks from storage
   */
  async loadTasks(): Promise<StoredTask[]> {
    try {
      const rawData = this.storage.getItem(STORAGE_KEY);
      
      if (!rawData) {
        return [];
      }

      const parsedData = JSON.parse(rawData);
      
      // Handle different data formats for robustness
      if (Array.isArray(parsedData)) {
        // Direct array format (legacy or simple format)
        return filterValidStoredTasks(parsedData);
      }
      
      // If it's an object, it might have a structured format
      if (parsedData && typeof parsedData === 'object' && Array.isArray(parsedData.tasks)) {
        return filterValidStoredTasks(parsedData.tasks);
      }

      // If it's not an array or structured object, return empty array
      return [];
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      
      // For any other error (like JSON parse errors), return empty array
      return [];
    }
  }

  /**
   * Save all tasks to storage
   */
  async saveTasks(tasks: StoredTask[]): Promise<void> {
    try {
      const dataToStore = JSON.stringify(tasks);
      this.storage.setItem(STORAGE_KEY, dataToStore);
    } catch (error) {
      if (error instanceof StorageUnavailableError || error instanceof QuotaExceededError) {
        throw error;
      }
      throw new StorageUnavailableError();
    }
  }

  /**
   * Add a single task to storage
   */
  async addTask(task: StoredTask): Promise<void> {
    const tasks = await this.loadTasks();
    tasks.push(task);
    await this.saveTasks(tasks);
  }

  /**
   * Update a task in storage
   */
  async updateTask(id: string, updatedTask: StoredTask): Promise<void> {
    const tasks = await this.loadTasks();
    const index = tasks.findIndex(task => task.id === id);
    
    if (index === -1) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    tasks[index] = updatedTask;
    await this.saveTasks(tasks);
  }

  /**
   * Delete a task from storage
   */
  async deleteTask(id: string): Promise<void> {
    const tasks = await this.loadTasks();
    const filteredTasks = tasks.filter(task => task.id !== id);
    
    if (filteredTasks.length === tasks.length) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    await this.saveTasks(filteredTasks);
  }

  /**
   * Find a task by ID
   */
  async findTask(id: string): Promise<StoredTask | null> {
    const tasks = await this.loadTasks();
    return tasks.find(task => task.id === id) || null;
  }

  /**
   * Clear all tasks from storage
   */
  async clearAllTasks(): Promise<void> {
    try {
      this.storage.removeItem(STORAGE_KEY);
    } catch (error) {
      if (error instanceof StorageUnavailableError) {
        throw error;
      }
      throw new StorageUnavailableError();
    }
  }
}

/**
 * Default storage instance
 */
export const taskStorage = new TaskStorage();