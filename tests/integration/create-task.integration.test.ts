/**
 * Integration Test: Create First Task
 * Based on quickstart.md Scenario 1
 * 
 * Given: Empty todo application
 * When: User enters "Buy groceries" and submits
 * Then: Task appears in list with incomplete status
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: Create First Task', () => {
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

  describe('Given: Empty todo application', () => {
    it('should create and display first task when user enters valid text', async () => {
      // Given: Empty todo application
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      // Verify application starts empty
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

      // When: User enters "Buy groceries" and submits
      const startTime = performance.now();
      
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);
      
      const endTime = performance.now();
      const operationTime = endTime - startTime;

      // Then: Task appears in list with incomplete status
      await waitFor(() => {
        const taskItem = screen.getByRole('listitem');
        expect(taskItem).toBeInTheDocument();
      });

      // Verify task content and status
      const task = screen.getByText('Buy groceries');
      const checkbox = screen.getByRole('checkbox');
      
      expect(task).toBeInTheDocument();
      expect(checkbox).not.toBeChecked();
      expect(checkbox).toHaveAccessibleName('Mark "Buy groceries" as complete');

      // Verify performance requirement (<100ms)
      expect(operationTime).toBeLessThan(100);

      // Verify task persistence in localStorage
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(1);
      expect(storedTasks[0]).toMatchObject({
        text: 'Buy groceries',
        completed: false,
        id: expect.any(String),
        createdAt: expect.any(String),
        updatedAt: expect.any(String)
      });

      // Verify input is cleared after submission
      expect(taskInput).toHaveValue('');
    });

    it('should handle task creation via Enter key', async () => {
      // Given: Empty todo application
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });

      // When: User types text and presses Enter
      await userEvent.type(taskInput, 'Buy groceries{enter}');

      // Then: Task appears in list
      await waitFor(() => {
        expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      });

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).not.toBeChecked();
    });

    it('should generate unique IDs for multiple task creations', async () => {
      // Given: Empty todo application
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User creates multiple tasks
      await userEvent.type(taskInput, 'First task');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Second task');
      await userEvent.click(submitButton);

      // Then: Both tasks appear with unique IDs
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
      });

      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(2);
      expect(storedTasks[0].id).not.toBe(storedTasks[1].id);
      expect(storedTasks[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
      expect(storedTasks[1].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should handle task creation when storage is unavailable', async () => {
      // Given: localStorage is unavailable
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User tries to create a task
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);

      // Then: Task still appears in memory-only mode
      await waitFor(() => {
        expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      });

      // And error notification is shown
      expect(screen.getByText(/storage unavailable/i)).toBeInTheDocument();

      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });

    it('should update task timestamps correctly', async () => {
      // Given: Empty todo application with mocked time
      const mockDate = new Date('2024-01-01T12:00:00.000Z');
      jest.useFakeTimers();
      jest.setSystemTime(mockDate);

      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User creates a task
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);

      // Then: Task has correct timestamps
      await waitFor(() => {
        const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
        expect(storedTasks[0].createdAt).toBe(mockDate.toISOString());
        expect(storedTasks[0].updatedAt).toBe(mockDate.toISOString());
      });

      jest.useRealTimers();
    });
  });
});