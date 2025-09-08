'use client';

/**
 * TodoApp Component - Main Todo Application with full functionality
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TaskInput } from './TaskInput';
import { TaskList } from './TaskList';
import { taskService } from '@/lib/todo-lib';
import type { 
  TodoAppProps, 
  Task, 
  TaskFilter,
  TaskEventHandlers,
  ComponentState 
} from '../../specs/001-todo/contracts/ui-components';
import {
  TaskNotFoundError,
  InvalidTaskTextError,
  StorageUnavailableError,
  QuotaExceededError
} from '@/lib/todo-lib';

export function TodoApp({ initialTasks = [] }: TodoAppProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [state, setState] = useState<ComponentState>({
    loading: true,
    error: null,
    dirty: false
  });
  const [announcement, setAnnouncement] = useState<string>('');
  const [showConfirmation, setShowConfirmation] = useState<{
    show: boolean;
    taskId?: string;
    message?: string;
  }>({ show: false });

  // Load tasks on mount
  useEffect(() => {
    const loadTasks = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        
        if (!taskService) {
          // Development/test mode - use initial tasks or empty array
          setTasks(initialTasks);
          setAnnouncement(`${initialTasks.length} tasks loaded`);
          return;
        }
        
        const loadedTasks = await taskService.getTasks();
        setTasks(loadedTasks);
        setAnnouncement(`${loadedTasks.length} tasks loaded`);
      } catch (err) {
        console.error('Failed to load tasks:', err);
        setState(prev => ({ 
          ...prev, 
          error: err instanceof Error ? err.message : 'Failed to load tasks' 
        }));
      } finally {
        setState(prev => ({ ...prev, loading: false }));
      }
    };

    loadTasks();
  }, [initialTasks]);

  // Announce changes to screen readers
  const announceChange = useCallback((message: string) => {
    setAnnouncement(message);
    setTimeout(() => setAnnouncement(''), 1000);
  }, []);

  // Handle task creation
  const handleTaskCreate: TaskEventHandlers['onTaskCreate'] = useCallback(async (text: string) => {
    try {
      setState(prev => ({ ...prev, error: null }));
      
      if (!taskService) {
        // Fallback for test environment
        const newTask = {
          id: 'test-' + Date.now(),
          text,
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setTasks(prev => [newTask, ...prev]);
        setState(prev => ({ ...prev, dirty: true }));
        announceChange(`Task "${text}" added`);
        return;
      }
      
      const newTask = await taskService.createTask({ text });
      setTasks(prev => [newTask, ...prev]);
      setState(prev => ({ ...prev, dirty: true }));
      
      announceChange(`Task "${text}" added`);
    } catch (err) {
      const errorMessage = err instanceof InvalidTaskTextError 
        ? err.message
        : err instanceof QuotaExceededError
        ? 'Storage quota exceeded. Please delete some tasks.'
        : err instanceof StorageUnavailableError
        ? 'Storage is not available. Changes will not be saved.'
        : 'Failed to create task';
      
      setState(prev => ({ ...prev, error: errorMessage }));
      throw err; // Re-throw so TaskInput can handle UI state
    }
  }, [announceChange]);

  // Handle task toggle
  const handleTaskToggle: TaskEventHandlers['onTaskToggle'] = useCallback(async (id: string) => {
    try {
      setState(prev => ({ ...prev, error: null }));
      
      if (!taskService) {
        // Fallback for test environment
        const updatedTasks = tasks.map(task => 
          task.id === id 
            ? { ...task, completed: !task.completed, updatedAt: new Date() }
            : task
        );
        const updatedTask = updatedTasks.find(task => task.id === id);
        if (updatedTask) {
          setTasks(updatedTasks);
          setState(prev => ({ ...prev, dirty: true }));
          const action = updatedTask.completed ? 'completed' : 'marked as incomplete';
          announceChange(`Task "${updatedTask.text}" ${action}`);
        }
        return;
      }
      
      const updatedTask = await taskService.toggleTask(id);
      setTasks(prev => prev.map(task => task.id === id ? updatedTask : task));
      setState(prev => ({ ...prev, dirty: true }));
      
      const action = updatedTask.completed ? 'completed' : 'marked as incomplete';
      announceChange(`Task "${updatedTask.text}" ${action}`);
    } catch (err) {
      if (err instanceof TaskNotFoundError) {
        // Remove task from local state if it doesn't exist
        setTasks(prev => prev.filter(task => task.id !== id));
        announceChange('Task no longer exists');
      } else {
        setState(prev => ({ 
          ...prev, 
          error: 'Failed to update task'
        }));
      }
    }
  }, [announceChange, tasks]);

  // Handle task deletion with confirmation
  const handleTaskDelete: TaskEventHandlers['onTaskDelete'] = useCallback(async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    // Show confirmation dialog
    setShowConfirmation({
      show: true,
      taskId: id,
      message: `Are you sure you want to delete "${task.text}"?`
    });
  }, [tasks]);

  // Confirm deletion
  const confirmDelete = useCallback(async () => {
    const { taskId } = showConfirmation;
    if (!taskId) return;

    try {
      setState(prev => ({ ...prev, error: null }));
      
      const task = tasks.find(t => t.id === taskId);
      
      if (!taskService) {
        // Fallback for test environment
        setTasks(prev => prev.filter(task => task.id !== taskId));
        setState(prev => ({ ...prev, dirty: true }));
        if (task) {
          announceChange(`Task "${task.text}" deleted`);
        }
        return;
      }
      
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
      setState(prev => ({ ...prev, dirty: true }));
      
      if (task) {
        announceChange(`Task "${task.text}" deleted`);
      }
    } catch (err) {
      if (err instanceof TaskNotFoundError) {
        // Remove from local state anyway
        setTasks(prev => prev.filter(task => task.id !== taskId));
        announceChange('Task was already deleted');
      } else {
        setState(prev => ({ 
          ...prev, 
          error: 'Failed to delete task'
        }));
      }
    } finally {
      setShowConfirmation({ show: false });
    }
  }, [showConfirmation, tasks, announceChange]);

  // Cancel deletion
  const cancelDelete = useCallback(() => {
    setShowConfirmation({ show: false });
  }, []);

  // Filter tasks based on current filter
  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active':
        return tasks.filter(task => !task.completed);
      case 'completed':
        return tasks.filter(task => task.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  // Task counts
  const taskCounts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;
    return { total, active, completed };
  }, [tasks]);

  // Clear error when user starts interacting
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            {/* Header */}
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-8">
              Todo App
            </h1>
            
            {/* Global error display */}
            {state.error && (
              <div 
                role="alert"
                className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg"
              >
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-red-700">{state.error}</p>
                    <button
                      onClick={clearError}
                      className="mt-2 text-xs text-red-600 underline hover:no-underline"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Task Input */}
            <div className="mb-6">
              <TaskInput
                onSubmit={handleTaskCreate}
                disabled={state.loading}
                placeholder="What needs to be done?"
                maxLength={500}
              />
            </div>
            
            {/* Task Filters */}
            <div className="mb-6">
              <div className="flex justify-center gap-1 p-1 bg-gray-100 rounded-lg">
                {(['all', 'active', 'completed'] as TaskFilter[]).map((filterOption) => (
                  <button
                    key={filterOption}
                    onClick={() => setFilter(filterOption)}
                    className={`
                      flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors
                      ${filter === filterOption
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }
                    `}
                    aria-pressed={filter === filterOption}
                  >
                    {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
                    {' '}
                    ({filterOption === 'all' ? taskCounts.total : taskCounts[filterOption]})
                  </button>
                ))}
              </div>
            </div>
            
            {/* Task List */}
            <TaskList
              tasks={filteredTasks}
              onToggle={handleTaskToggle}
              onDelete={handleTaskDelete}
              loading={state.loading}
              error={state.loading ? null : state.error}
            />
            
            {/* Task Summary */}
            {taskCounts.total > 0 && !state.loading && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-center text-sm text-gray-600">
                  {taskCounts.active} of {taskCounts.total} tasks remaining
                </p>
              </div>
            )}
          </div>
        </div>
        
        {/* Storage status */}
        {taskService && !taskService.isStorageAvailable() && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ Local storage is not available. Your tasks will not be saved between sessions.
            </p>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmation.show && (
        <div 
          role="dialog" 
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="fixed inset-0 z-50 overflow-y-auto"
        >
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="fixed inset-0 bg-black bg-opacity-25" onClick={cancelDelete}></div>
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 id="confirm-title" className="text-lg font-medium text-gray-900 mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 mb-6">
                {showConfirmation.message}
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded-md"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screen reader announcements */}
      <div 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
    </main>
  );
}

export default TodoApp;