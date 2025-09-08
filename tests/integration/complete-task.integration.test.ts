/**
 * Integration Test: Complete Task
 * Based on quickstart.md Scenario 2
 * 
 * Given: Task "Buy groceries" exists in list
 * When: User clicks checkbox to mark complete
 * Then: Task shows as completed but remains visible
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: Complete Task', () => {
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

  describe('Given: Task "Buy groceries" exists in list', () => {
    beforeEach(async () => {
      // Setup: Create initial task
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      });
    });

    it('should mark task as completed when checkbox is clicked', async () => {
      // Given: Task exists (setup in beforeEach)
      const checkbox = screen.getByRole('checkbox');
      const taskText = screen.getByText('Buy groceries');
      
      expect(checkbox).not.toBeChecked();
      expect(taskText).not.toHaveClass('line-through');

      // When: User clicks checkbox to mark complete
      const startTime = performance.now();
      
      await userEvent.click(checkbox);
      
      const endTime = performance.now();
      const operationTime = endTime - startTime;

      // Then: Task shows as completed but remains visible
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });

      // Verify visual completion indicators
      expect(taskText).toHaveClass('line-through', 'text-gray-500');
      expect(taskText.closest('[role="listitem"]')).toHaveClass('opacity-75');

      // Verify accessibility attributes
      expect(checkbox).toHaveAccessibleName('Mark "Buy groceries" as incomplete');
      expect(taskText.closest('[role="listitem"]')).toHaveAttribute('aria-label', 'Completed task: Buy groceries');

      // Verify performance requirement (<100ms)
      expect(operationTime).toBeLessThan(100);

      // Verify persistence in localStorage
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0]).toMatchObject({
        text: 'Buy groceries',
        completed: true,
        updatedAt: expect.any(String)
      });

      // Verify task remains visible in list
      expect(screen.getByRole('listitem')).toBeInTheDocument();
    });

    it('should toggle task back to incomplete when clicked again', async () => {
      // Given: Task is completed
      const checkbox = screen.getByRole('checkbox');
      await userEvent.click(checkbox);
      
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });

      // When: User clicks checkbox again
      await userEvent.click(checkbox);

      // Then: Task returns to incomplete status
      await waitFor(() => {
        expect(checkbox).not.toBeChecked();
      });

      const taskText = screen.getByText('Buy groceries');
      expect(taskText).not.toHaveClass('line-through', 'text-gray-500');
      expect(taskText.closest('[role="listitem"]')).not.toHaveClass('opacity-75');

      // Verify storage is updated
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].completed).toBe(false);
    });

    it('should handle completion via keyboard (Space key)', async () => {
      // Given: Task exists and checkbox is focused
      const checkbox = screen.getByRole('checkbox');
      checkbox.focus();

      // When: User presses Space key
      await userEvent.keyboard(' ');

      // Then: Task is marked as completed
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });

      const taskText = screen.getByText('Buy groceries');
      expect(taskText).toHaveClass('line-through');
    });

    it('should update timestamp when task is completed', async () => {
      // Given: Task exists with initial timestamp
      const initialTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      const originalUpdatedAt = initialTasks[0].updatedAt;

      // Mock time advance
      const mockDate = new Date('2024-01-01T13:00:00.000Z');
      jest.useFakeTimers();
      jest.setSystemTime(mockDate);

      const checkbox = screen.getByRole('checkbox');

      // When: User completes the task
      await userEvent.click(checkbox);

      // Then: updatedAt timestamp is updated
      await waitFor(() => {
        const updatedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
        expect(updatedTasks[0].updatedAt).toBe(mockDate.toISOString());
        expect(updatedTasks[0].updatedAt).not.toBe(originalUpdatedAt);
      });

      jest.useRealTimers();
    });

    it('should handle multiple tasks with mixed completion status', async () => {
      // Given: Multiple tasks exist
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      await userEvent.type(taskInput, 'Walk the dog');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Do laundry');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
      });

      // When: User completes second task only
      const checkboxes = screen.getAllByRole('checkbox');
      await userEvent.click(checkboxes[1]); // Complete "Walk the dog"

      // Then: Only second task shows as completed
      await waitFor(() => {
        expect(checkboxes[0]).not.toBeChecked(); // Buy groceries
        expect(checkboxes[1]).toBeChecked();     // Walk the dog
        expect(checkboxes[2]).not.toBeChecked(); // Do laundry
      });

      // Verify correct styling applied
      expect(screen.getByText('Buy groceries')).not.toHaveClass('line-through');
      expect(screen.getByText('Walk the dog')).toHaveClass('line-through');
      expect(screen.getByText('Do laundry')).not.toHaveClass('line-through');

      // Verify storage state
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].completed).toBe(false);
      expect(storedTasks[1].completed).toBe(true);
      expect(storedTasks[2].completed).toBe(false);
    });

    it('should handle completion when storage fails', async () => {
      // Given: Task exists but storage will fail
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const checkbox = screen.getByRole('checkbox');

      // When: User tries to complete task
      await userEvent.click(checkbox);

      // Then: UI still updates (optimistic update)
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });

      // And error notification is shown
      expect(screen.getByText(/failed to save/i)).toBeInTheDocument();

      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });

    it('should maintain task order when completing tasks', async () => {
      // Given: Multiple tasks in specific order
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      await userEvent.type(taskInput, 'Second task');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Third task');
      await userEvent.click(submitButton);

      // When: User completes middle task
      const checkboxes = screen.getAllByRole('checkbox');
      await userEvent.click(checkboxes[1]); // Complete second task

      // Then: Task order is preserved
      const listItems = screen.getAllByRole('listitem');
      expect(listItems[0]).toHaveTextContent('Buy groceries');
      expect(listItems[1]).toHaveTextContent('Second task');
      expect(listItems[2]).toHaveTextContent('Third task');

      // Verify only middle task is completed
      expect(checkboxes[0]).not.toBeChecked();
      expect(checkboxes[1]).toBeChecked();
      expect(checkboxes[2]).not.toBeChecked();
    });
  });
});