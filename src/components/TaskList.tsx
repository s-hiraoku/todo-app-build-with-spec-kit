/**
 * TaskList Component - Displays list of tasks with loading and error states
 */

import React, { useMemo, useCallback } from 'react';
import { TaskItem } from './TaskItem';
import type { 
  TaskListProps,
  Task
} from '../../specs/001-todo/contracts/ui-components';

export function TaskList({ 
  tasks, 
  onToggle, 
  onDelete, 
  loading = false, 
  error = null 
}: TaskListProps) {
  // Filter out any malformed tasks
  const validTasks = useMemo(() => {
    return tasks.filter(isValidTask);
  }, [tasks]);

  const handleRetry = useCallback(() => {
    // Trigger a refresh/retry by reloading the page
    // In a real app, this would call a refresh function passed as prop
    window.location.reload();
  }, []);

  // Count totals for accessibility
  const taskCount = validTasks.length;
  const completedCount = validTasks.filter(task => task.completed).length;
  const activeCount = taskCount - completedCount;

  // Error state takes precedence
  if (error) {
    return (
      <div className="space-y-4">
        <div 
          role="alert" 
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <div className="flex items-start gap-3">
            <svg 
              className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800">
                Error loading tasks
              </h3>
              <p className="text-sm text-red-700 mt-1">
                {error}
              </p>
              <button
                onClick={handleRetry}
                className="mt-3 text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        <div 
          role="progressbar" 
          className="flex items-center justify-center p-8"
          aria-label="Loading tasks"
        >
          <div className="flex items-center gap-3">
            <svg 
              className="animate-spin h-5 w-5 text-blue-600" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-gray-600 text-sm">Loading tasks...</span>
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (taskCount === 0) {
    return (
      <div className="space-y-4">
        <div 
          role="region" 
          aria-label="Empty task list"
          className="text-center py-12"
        >
          <svg 
            className="w-12 h-12 text-gray-400 mx-auto mb-4" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" 
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No tasks yet
          </h3>
          <p className="text-gray-600 text-sm">
            Add your first task above to get started
          </p>
        </div>
        
        {/* Live region for announcements */}
        <div 
          role="status" 
          aria-live="polite" 
          className="sr-only"
          aria-atomic="true"
        >
          Task list is empty
        </div>
      </div>
    );
  }

  // Task list with virtualization for large lists (only for very large lists)
  const shouldVirtualize = taskCount > 5000;
  const visibleTasks = shouldVirtualize ? validTasks.slice(0, 50) : validTasks;

  return (
    <div className="space-y-4">
      {/* Task count summary - no role="status" to avoid duplicate */}
      <div 
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {taskCount} tasks total, {completedCount} completed, {activeCount} active
      </div>

      {/* Task summary for screen readers */}
      <div 
        className="text-sm text-gray-600 mb-3"
        aria-label={`${taskCount} tasks`}
      >
        {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
        {taskCount > 0 && (
          <>
            {' • '}
            {completedCount} completed
            {' • '}
            {activeCount} active
          </>
        )}
      </div>

      {/* Virtualization notice */}
      {shouldVirtualize && (
        <div className="text-xs text-gray-500 mb-2">
          Showing first 50 of {taskCount} tasks (virtualized)
        </div>
      )}

      {/* Task list */}
      <ul 
        role="list" 
        className="space-y-2"
        aria-label={`Task list containing ${taskCount} items`}
      >
        {visibleTasks.map((task, index) => (
          <li 
            key={task.id} 
            role="listitem"
            data-testid={`task-item-${task.id}`}
          >
            <TaskItem
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
              index={index}
              ariaLabel={`Task ${index + 1} of ${taskCount}`}
            />
          </li>
        ))}
      </ul>

      {/* Live region for dynamic updates */}
      <div 
        role="status" 
        aria-live="polite" 
        className="sr-only"
        aria-atomic="false"
      >
        {/* This will be used to announce task changes */}
      </div>
    </div>
  );
}

// Helper function to validate task objects
function isValidTask(task: any): task is Task {
  return task &&
    typeof task.id === 'string' &&
    typeof task.text === 'string' &&
    typeof task.completed === 'boolean' &&
    task.createdAt instanceof Date &&
    task.updatedAt instanceof Date;
}