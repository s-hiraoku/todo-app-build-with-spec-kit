/**
 * Validation functions for the todo-lib library
 * Provides task data validation according to the data model rules
 */

import type { Task, StoredTask, ValidationResult } from './types';
import { TaskValidationError } from './errors';
import { InvalidTaskTextError } from '../../../specs/001-todo/contracts/todo-service';

/**
 * UUID v4 regex pattern
 */
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validates task text according to business rules
 * - Must be non-empty after trimming
 * - Must be between 1-500 characters
 */
export function validateTaskText(text: string): void {
  if (typeof text !== 'string') {
    throw new InvalidTaskTextError(text);
  }

  const trimmed = text.trim();
  
  if (trimmed.length === 0) {
    throw new InvalidTaskTextError(text);
  }
  
  if (trimmed.length > 500) {
    throw new InvalidTaskTextError(text);
  }
}

/**
 * Validates UUID v4 format
 */
export function validateUUID(id: string): boolean {
  return typeof id === 'string' && UUID_V4_REGEX.test(id);
}

/**
 * Validates that a stored task object has all required fields with correct types
 */
export function validateStoredTask(obj: unknown): obj is StoredTask {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  const task = obj as Record<string, unknown>;

  // Check required string fields
  if (typeof task.id !== 'string' || !validateUUID(task.id)) {
    return false;
  }

  if (typeof task.text !== 'string') {
    return false;
  }

  if (typeof task.completed !== 'boolean') {
    return false;
  }

  // Check date fields are valid ISO strings
  if (typeof task.createdAt !== 'string' || isNaN(Date.parse(task.createdAt))) {
    return false;
  }

  if (typeof task.updatedAt !== 'string' || isNaN(Date.parse(task.updatedAt))) {
    return false;
  }

  // Validate text content
  try {
    validateTaskText(task.text);
  } catch {
    return false;
  }

  return true;
}

/**
 * Validates a complete Task object (with Date objects)
 */
export function validateTask(obj: unknown): obj is Task {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  const task = obj as Record<string, unknown>;

  // Check required fields
  if (typeof task.id !== 'string' || !validateUUID(task.id)) {
    return false;
  }

  if (typeof task.text !== 'string') {
    return false;
  }

  if (typeof task.completed !== 'boolean') {
    return false;
  }

  if (!(task.createdAt instanceof Date) || isNaN(task.createdAt.getTime())) {
    return false;
  }

  if (!(task.updatedAt instanceof Date) || isNaN(task.updatedAt.getTime())) {
    return false;
  }

  // Validate text content
  try {
    validateTaskText(task.text);
  } catch {
    return false;
  }

  return true;
}

/**
 * Validates an array of stored tasks and returns only valid ones
 */
export function filterValidStoredTasks(tasks: unknown[]): StoredTask[] {
  return tasks.filter(validateStoredTask);
}

/**
 * Converts a StoredTask to a Task (with Date objects)
 */
export function storedTaskToTask(stored: StoredTask): Task {
  return {
    id: stored.id,
    text: stored.text,
    completed: stored.completed,
    createdAt: new Date(stored.createdAt),
    updatedAt: new Date(stored.updatedAt)
  };
}

/**
 * Converts a Task to a StoredTask (with ISO string dates)
 */
export function taskToStoredTask(task: Task): StoredTask {
  return {
    id: task.id,
    text: task.text,
    completed: task.completed,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString()
  };
}

/**
 * Comprehensive validation result for debugging
 */
export function validateTaskDetailed(obj: unknown): ValidationResult {
  const errors: string[] = [];

  if (!obj || typeof obj !== 'object') {
    errors.push('Task must be an object');
    return { isValid: false, errors };
  }

  const task = obj as Record<string, unknown>;

  // Validate ID
  if (typeof task.id !== 'string') {
    errors.push('ID must be a string');
  } else if (!validateUUID(task.id)) {
    errors.push('ID must be a valid UUID v4');
  }

  // Validate text
  if (typeof task.text !== 'string') {
    errors.push('Text must be a string');
  } else {
    try {
      validateTaskText(task.text);
    } catch (error) {
      if (error instanceof InvalidTaskTextError) {
        errors.push(error.message);
      }
    }
  }

  // Validate completed
  if (typeof task.completed !== 'boolean') {
    errors.push('Completed must be a boolean');
  }

  // Validate dates
  if (!(task.createdAt instanceof Date)) {
    errors.push('CreatedAt must be a Date object');
  } else if (isNaN(task.createdAt.getTime())) {
    errors.push('CreatedAt must be a valid date');
  }

  if (!(task.updatedAt instanceof Date)) {
    errors.push('UpdatedAt must be a Date object');
  } else if (isNaN(task.updatedAt.getTime())) {
    errors.push('UpdatedAt must be a valid date');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}