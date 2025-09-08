/**
 * Main entry point for the todo-lib library
 * Exports all public interfaces, classes, and functions
 */

// Core types
export type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskServiceContract,
  StorageContract,
  StoredTask,
  TaskStorage as TaskStorageType,
  ValidationResult
} from './types';

// Error classes
export {
  TaskNotFoundError,
  InvalidTaskTextError,
  StorageUnavailableError,
  QuotaExceededError,
  TaskValidationError,
  isTaskNotFoundError,
  isInvalidTaskTextError,
  isStorageUnavailableError,
  isQuotaExceededError,
  isTaskValidationError
} from './errors';

// Validation functions
export {
  validateTaskText,
  validateUUID,
  validateStoredTask,
  validateTask,
  filterValidStoredTasks,
  storedTaskToTask,
  taskToStoredTask,
  validateTaskDetailed
} from './validation';

// Storage classes
export {
  LocalStorage,
  TaskStorage,
  taskStorage
} from './storage';

// Main service class
export {
  TaskService,
  taskService
} from './service';

// Re-export from contract for convenience
export {
  TaskNotFoundError as ContractTaskNotFoundError,
  InvalidTaskTextError as ContractInvalidTaskTextError,
  StorageUnavailableError as ContractStorageUnavailableError,
  QuotaExceededError as ContractQuotaExceededError
} from '../../../specs/001-todo/contracts/todo-service';

// Default export for easy importing
export { taskService as default } from './service';