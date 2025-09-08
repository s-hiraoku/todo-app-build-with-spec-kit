/**
 * Integration Test: Storage Persistence
 * Based on quickstart.md Edge Case Testing
 * 
 * Tests data persistence across browser sessions, quota exceeded handling,
 * and storage unavailability scenarios
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: Storage Persistence', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Mock performance.now for timing tests
    jest.spyOn(performance, 'now').mockReturnValue(0);
  });

  afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  describe('Browser Session Persistence', () => {
    it('should persist tasks across browser refresh', async () => {
      // Given: User creates tasks in first session
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Walk the dog');
      await userEvent.click(submitButton);

      // Complete first task
      const checkbox = screen.getAllByRole('checkbox')[0];
      await userEvent.click(checkbox);

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(checkbox).toBeChecked();
      });

      // Verify initial storage
      const initialTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(initialTasks).toHaveLength(2);
      expect(initialTasks[0]).toMatchObject({
        text: 'Buy groceries',
        completed: true
      });
      expect(initialTasks[1]).toMatchObject({
        text: 'Walk the dog',
        completed: false
      });

      // When: Browser is refreshed (new component instance)
      render(<TodoApp />);

      // Then: Tasks are restored with correct state
      await waitFor(() => {
        const restoredItems = screen.getAllByRole('listitem');
        expect(restoredItems).toHaveLength(2);
      });

      const restoredCheckboxes = screen.getAllByRole('checkbox');
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.getByText('Walk the dog')).toBeInTheDocument();
      expect(restoredCheckboxes[0]).toBeChecked();
      expect(restoredCheckboxes[1]).not.toBeChecked();

      // Verify completion styling is restored
      expect(screen.getByText('Buy groceries')).toHaveClass('line-through');
      expect(screen.getByText('Walk the dog')).not.toHaveClass('line-through');
    });

    it('should handle empty storage on first visit', async () => {
      // Given: Fresh browser with no stored data
      expect(localStorage.getItem('todo-tasks')).toBeNull();

      // When: User opens application
      render(<TodoApp />);

      // Then: Empty state is displayed
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();

      // And storage is initialized
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toEqual([]);
    });

    it('should handle corrupted storage data gracefully', async () => {
      // Given: Corrupted JSON in localStorage
      localStorage.setItem('todo-tasks', 'invalid-json{');

      // When: User opens application
      render(<TodoApp />);

      // Then: Application starts with empty state
      await waitFor(() => {
        expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
      });

      // And error notification is shown
      expect(screen.getByText(/storage data corrupted.*starting fresh/i)).toBeInTheDocument();

      // And storage is reset to valid state
      const restoredTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(restoredTasks).toEqual([]);
    });

    it('should handle malformed task objects in storage', async () => {
      // Given: Storage with malformed task objects
      const malformedTasks = [
        { text: 'Valid task', completed: false, id: '123', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
        { text: 'Missing fields' }, // Missing required fields
        { id: '456', completed: true }, // Missing text
        'not-an-object', // Not even an object
        { text: 'Another valid task', completed: true, id: '789', createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];
      
      localStorage.setItem('todo-tasks', JSON.stringify(malformedTasks));

      // When: User opens application
      render(<TodoApp />);

      // Then: Only valid tasks are displayed
      await waitFor(() => {
        const items = screen.getAllByRole('listitem');
        expect(items).toHaveLength(2);
      });

      expect(screen.getByText('Valid task')).toBeInTheDocument();
      expect(screen.getByText('Another valid task')).toBeInTheDocument();
      expect(screen.queryByText('Missing fields')).not.toBeInTheDocument();

      // And error notification is shown
      expect(screen.getByText(/some tasks could not be loaded/i)).toBeInTheDocument();

      // And storage is cleaned
      const cleanedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(cleanedTasks).toHaveLength(2);
      expect(cleanedTasks.every(task => task.text && typeof task.completed === 'boolean')).toBe(true);
    });
  });

  describe('Storage Quota Exceeded Handling', () => {
    it('should handle QuotaExceededError gracefully during task creation', async () => {
      // Given: localStorage quota is exceeded
      const originalSetItem = localStorage.setItem;
      let callCount = 0;
      localStorage.setItem = jest.fn().mockImplementation((key, value) => {
        callCount++;
        if (callCount === 1) {
          // First call succeeds (for initialization)
          originalSetItem.call(localStorage, key, value);
        } else {
          // Subsequent calls fail with quota exceeded
          const error = new Error('QuotaExceededError');
          error.name = 'QuotaExceededError';
          throw error;
        }
      });

      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User tries to create a task
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);

      // Then: Task appears in UI (memory-only mode)
      await waitFor(() => {
        expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      });

      // And user is notified about storage issue
      expect(screen.getByText(/storage quota exceeded/i)).toBeInTheDocument();
      expect(screen.getByText(/tasks will not persist/i)).toBeInTheDocument();

      // And cleanup suggestion is provided
      expect(screen.getByRole('button', { name: /clear completed tasks/i })).toBeInTheDocument();

      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });

    it('should provide cleanup options when quota exceeded', async () => {
      // Given: Storage has many completed tasks
      const completedTasks = Array.from({ length: 50 }, (_, i) => ({
        id: `task-${i}`,
        text: `Completed task ${i + 1}`,
        completed: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }));
      
      const activeTasks = Array.from({ length: 5 }, (_, i) => ({
        id: `active-${i}`,
        text: `Active task ${i + 1}`,
        completed: false,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }));

      localStorage.setItem('todo-tasks', JSON.stringify([...completedTasks, ...activeTasks]));

      // Mock quota exceeded error
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });

      render(<TodoApp />);

      // When: User sees quota exceeded notification
      await waitFor(() => {
        expect(screen.getByText(/storage quota exceeded/i)).toBeInTheDocument();
      });

      // Then: Cleanup options are provided
      const cleanupButton = screen.getByRole('button', { name: /clear completed tasks/i });
      expect(cleanupButton).toBeInTheDocument();
      expect(screen.getByText(/50 completed tasks can be removed/i)).toBeInTheDocument();

      // When: User clicks cleanup
      localStorage.setItem = originalSetItem; // Restore for cleanup
      await userEvent.click(cleanupButton);

      // Then: Completed tasks are removed
      await waitFor(() => {
        expect(screen.getByText(/completed tasks cleared/i)).toBeInTheDocument();
      });

      const remainingTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(remainingTasks).toHaveLength(5);
      expect(remainingTasks.every(task => !task.completed)).toBe(true);
    });

    it('should handle quota exceeded during task updates', async () => {
      // Given: Task exists and quota will be exceeded on update
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      });

      // Mock quota exceeded for updates
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });

      // When: User tries to complete task
      const checkbox = screen.getByRole('checkbox');
      await userEvent.click(checkbox);

      // Then: UI updates optimistically
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });

      // But user is notified about storage failure
      expect(screen.getByText(/failed to save changes/i)).toBeInTheDocument();
      expect(screen.getByText(/changes may be lost on page refresh/i)).toBeInTheDocument();

      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });
  });

  describe('Storage Unavailable Scenarios', () => {
    it('should handle localStorage being completely unavailable', async () => {
      // Given: localStorage is not available (private browsing mode)
      const originalLocalStorage = window.localStorage;
      delete (window as any).localStorage;

      render(<TodoApp />);

      // Then: Application starts in memory-only mode
      expect(screen.getByText(/storage unavailable/i)).toBeInTheDocument();
      expect(screen.getByText(/memory-only mode/i)).toBeInTheDocument();

      // When: User creates tasks
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.type(taskInput, 'Memory task');
      await userEvent.click(submitButton);

      // Then: Tasks work in memory
      await waitFor(() => {
        expect(screen.getByText('Memory task')).toBeInTheDocument();
      });

      // But persistence warning remains
      expect(screen.getByText(/tasks will not persist/i)).toBeInTheDocument();

      // Restore localStorage
      (window as any).localStorage = originalLocalStorage;
    });

    it('should handle Storage API disabled by browser policy', async () => {
      // Given: Storage operations throw SecurityError
      const originalSetItem = localStorage.setItem;
      const originalGetItem = localStorage.getItem;
      
      localStorage.setItem = jest.fn().mockImplementation(() => {
        throw new Error('SecurityError: The operation is insecure');
      });
      
      localStorage.getItem = jest.fn().mockImplementation(() => {
        throw new Error('SecurityError: The operation is insecure');
      });

      render(<TodoApp />);

      // Then: Application handles security error gracefully
      await waitFor(() => {
        expect(screen.getByText(/storage access denied/i)).toBeInTheDocument();
      });

      expect(screen.getByText(/browser security policy/i)).toBeInTheDocument();
      expect(screen.getByText(/memory-only mode/i)).toBeInTheDocument();

      // When: User creates tasks
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.type(taskInput, 'Security task');
      await userEvent.click(submitButton);

      // Then: Tasks work without storage
      await waitFor(() => {
        expect(screen.getByText('Security task')).toBeInTheDocument();
      });

      // Restore localStorage
      localStorage.setItem = originalSetItem;
      localStorage.getItem = originalGetItem;
    });

    it('should recover when storage becomes available again', async () => {
      // Given: Storage initially unavailable
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      render(<TodoApp />);

      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // Create task in memory-only mode
      await userEvent.type(taskInput, 'Memory task');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Memory task')).toBeInTheDocument();
        expect(screen.getByText(/storage quota exceeded/i)).toBeInTheDocument();
      });

      // When: Storage becomes available again
      localStorage.setItem = originalSetItem;

      // Trigger a storage operation (create another task)
      await userEvent.type(taskInput, 'Persistent task');
      await userEvent.click(submitButton);

      // Then: Storage is restored
      await waitFor(() => {
        expect(screen.getByText('Persistent task')).toBeInTheDocument();
        expect(screen.queryByText(/storage quota exceeded/i)).not.toBeInTheDocument();
      });

      // And all tasks are now persisted
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(2);
      expect(storedTasks.find(task => task.text === 'Memory task')).toBeDefined();
      expect(storedTasks.find(task => task.text === 'Persistent task')).toBeDefined();
    });
  });

  describe('Performance with Large Storage', () => {
    it('should load large task lists efficiently', async () => {
      // Given: Large number of tasks in storage
      const largeTasks = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i + 1}`,
        completed: i % 3 === 0, // Every third task completed
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }));

      localStorage.setItem('todo-tasks', JSON.stringify(largeTasks));

      // When: Application loads
      const startTime = performance.now();
      render(<TodoApp />);

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(1000);
      });

      const endTime = performance.now();
      const loadTime = endTime - startTime;

      // Then: Performance is acceptable
      expect(loadTime).toBeLessThan(2000); // Under 2 seconds for 1000 tasks

      // And task summary is correct
      expect(screen.getByText(/1000 tasks total/i)).toBeInTheDocument();
      expect(screen.getByText(/334 completed.*666 remaining/i)).toBeInTheDocument();

      // Verify storage operations remain fast
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      const operationStart = performance.now();
      await userEvent.type(taskInput, 'New task');
      await userEvent.click(submitButton);
      const operationEnd = performance.now();

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(1001);
      });

      expect(operationEnd - operationStart).toBeLessThan(100); // Still under 100ms
    });

    it('should handle storage size limits gracefully', async () => {
      // Given: Storage is near capacity
      const veryLongText = 'a'.repeat(1000);
      const largeTasks = Array.from({ length: 100 }, (_, i) => ({
        id: `task-${i}`,
        text: `${veryLongText} - Task ${i + 1}`,
        completed: false,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }));

      localStorage.setItem('todo-tasks', JSON.stringify(largeTasks));

      // Mock storage limit reached
      const originalSetItem = localStorage.setItem;
      let callCount = 0;
      localStorage.setItem = jest.fn().mockImplementation((key, value) => {
        callCount++;
        if (callCount === 1) {
          // First call succeeds (initialization)
          originalSetItem.call(localStorage, key, value);
        } else {
          // Subsequent calls hit quota
          throw new Error('QuotaExceededError');
        }
      });

      render(<TodoApp />);

      // When: User tries to add more tasks
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(100);
      });

      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.type(taskInput, 'Cannot persist');
      await userEvent.click(submitButton);

      // Then: User is informed about storage limits
      await waitFor(() => {
        expect(screen.getByText(/storage quota exceeded/i)).toBeInTheDocument();
        expect(screen.getByText(/consider removing old tasks/i)).toBeInTheDocument();
      });

      // And task still appears in UI
      expect(screen.getByText('Cannot persist')).toBeInTheDocument();

      localStorage.setItem = originalSetItem;
    });
  });
});