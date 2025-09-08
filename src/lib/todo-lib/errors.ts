/**
 * Custom error classes for the todo-lib library
 * Provides specific error types for different failure scenarios
 */

/**
 * Thrown when attempting to operate on a task that doesn't exist
 */
export class TaskNotFoundError extends Error {
  constructor(id: string) {
    super(`Task with id ${id} not found`);
    this.name = 'TaskNotFoundError';
  }
}

/**
 * Thrown when task text validation fails
 */
export class InvalidTaskTextError extends Error {
  constructor(text: string) {
    super(`Invalid task text: "${text}". Text must be non-empty and under 500 characters.`);
    this.name = 'InvalidTaskTextError';
  }
}

/**
 * Thrown when localStorage is not available
 */
export class StorageUnavailableError extends Error {
  constructor() {
    super('Local storage is not available');
    this.name = 'StorageUnavailableError';
  }
}

/**
 * Thrown when localStorage quota is exceeded
 */
export class QuotaExceededError extends Error {
  constructor() {
    super('Storage quota exceeded. Please delete some tasks.');
    this.name = 'QuotaExceededError';
  }
}

/**
 * Thrown when task validation fails
 */
export class TaskValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TaskValidationError';
  }
}

/**
 * Type guard to check if an error is a specific todo-lib error
 */
export function isTaskNotFoundError(error: unknown): error is TaskNotFoundError {
  return error instanceof TaskNotFoundError;
}

export function isInvalidTaskTextError(error: unknown): error is InvalidTaskTextError {
  return error instanceof InvalidTaskTextError;
}

export function isStorageUnavailableError(error: unknown): error is StorageUnavailableError {
  return error instanceof StorageUnavailableError;
}

export function isQuotaExceededError(error: unknown): error is QuotaExceededError {
  return error instanceof QuotaExceededError;
}

export function isTaskValidationError(error: unknown): error is TaskValidationError {
  return error instanceof TaskValidationError;
}