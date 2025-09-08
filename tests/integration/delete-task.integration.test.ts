/**
 * Integration Test: Delete Task
 * Based on quickstart.md Scenario 4
 * 
 * Given: Task exists in the list
 * When: User clicks delete button
 * Then: Task is permanently removed
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: Delete Task', () => {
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

  describe('Given: Task exists in the list', () => {
    beforeEach(async () => {
      // Setup: Create initial tasks
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Walk the dog');
      await userEvent.click(submitButton);
      
      await userEvent.type(taskInput, 'Do laundry');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
      });
    });

    it('should permanently remove task when delete button is clicked', async () => {
      // Given: Tasks exist (setup in beforeEach)
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.getByText('Walk the dog')).toBeInTheDocument();
      expect(screen.getByText('Do laundry')).toBeInTheDocument();

      // When: User clicks delete button for middle task
      const startTime = performance.now();
      
      const deleteButton = screen.getByRole('button', { name: /delete.*walk the dog/i });
      await userEvent.click(deleteButton);
      
      const endTime = performance.now();
      const operationTime = endTime - startTime;

      // Then: Task is permanently removed
      await waitFor(() => {
        expect(screen.queryByText('Walk the dog')).not.toBeInTheDocument();
      });

      // Verify remaining tasks are still present
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.getByText('Do laundry')).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(2);

      // Verify performance requirement (<100ms)
      expect(operationTime).toBeLessThan(100);

      // Verify persistence in localStorage
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(2);
      expect(storedTasks.find(task => task.text === 'Walk the dog')).toBeUndefined();
      expect(storedTasks.find(task => task.text === 'Buy groceries')).toBeDefined();
      expect(storedTasks.find(task => task.text === 'Do laundry')).toBeDefined();
    });

    it('should handle deleting first task in list', async () => {
      // Given: Multiple tasks exist
      const initialCount = screen.getAllByRole('listitem').length;

      // When: User deletes first task
      const deleteButton = screen.getByRole('button', { name: /delete.*buy groceries/i });
      await userEvent.click(deleteButton);

      // Then: First task is removed
      await waitFor(() => {
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      });

      expect(screen.getAllByRole('listitem')).toHaveLength(initialCount - 1);
      expect(screen.getByText('Walk the dog')).toBeInTheDocument();
      expect(screen.getByText('Do laundry')).toBeInTheDocument();

      // Verify remaining tasks maintain their order
      const listItems = screen.getAllByRole('listitem');
      expect(listItems[0]).toHaveTextContent('Walk the dog');
      expect(listItems[1]).toHaveTextContent('Do laundry');
    });

    it('should handle deleting last task in list', async () => {
      // Given: Multiple tasks exist
      const initialCount = screen.getAllByRole('listitem').length;

      // When: User deletes last task
      const deleteButton = screen.getByRole('button', { name: /delete.*do laundry/i });
      await userEvent.click(deleteButton);

      // Then: Last task is removed
      await waitFor(() => {
        expect(screen.queryByText('Do laundry')).not.toBeInTheDocument();
      });

      expect(screen.getAllByRole('listitem')).toHaveLength(initialCount - 1);
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.getByText('Walk the dog')).toBeInTheDocument();

      // Verify remaining tasks maintain their order
      const listItems = screen.getAllByRole('listitem');
      expect(listItems[0]).toHaveTextContent('Buy groceries');
      expect(listItems[1]).toHaveTextContent('Walk the dog');
    });

    it('should handle deleting completed tasks', async () => {
      // Given: Complete middle task first
      const checkboxes = screen.getAllByRole('checkbox');
      await userEvent.click(checkboxes[1]); // Complete "Walk the dog"

      await waitFor(() => {
        expect(checkboxes[1]).toBeChecked();
      });

      // When: User deletes the completed task
      const deleteButton = screen.getByRole('button', { name: /delete.*walk the dog/i });
      await userEvent.click(deleteButton);

      // Then: Completed task is removed
      await waitFor(() => {
        expect(screen.queryByText('Walk the dog')).not.toBeInTheDocument();
      });

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      
      // Verify remaining tasks are still incomplete
      const remainingCheckboxes = screen.getAllByRole('checkbox');
      expect(remainingCheckboxes[0]).not.toBeChecked();
      expect(remainingCheckboxes[1]).not.toBeChecked();
    });

    it('should handle keyboard deletion (Delete key)', async () => {
      // Given: Task exists and delete button is focused
      const deleteButton = screen.getByRole('button', { name: /delete.*buy groceries/i });
      deleteButton.focus();

      // When: User presses Delete or Enter key
      await userEvent.keyboard('{Enter}');

      // Then: Task is removed
      await waitFor(() => {
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      });

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should show confirmation dialog before deleting', async () => {
      // When: User clicks delete button
      const deleteButton = screen.getByRole('button', { name: /delete.*buy groceries/i });
      await userEvent.click(deleteButton);

      // Then: Confirmation dialog appears
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText(/are you sure.*delete.*buy groceries/i)).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', { name: /delete/i });
      const cancelButton = screen.getByRole('button', { name: /cancel/i });

      expect(confirmButton).toBeInTheDocument();
      expect(cancelButton).toBeInTheDocument();

      // When: User cancels deletion
      await userEvent.click(cancelButton);

      // Then: Task remains in list
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
      
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(3);

      // When: User confirms deletion
      await userEvent.click(deleteButton);
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      await userEvent.click(screen.getByRole('button', { name: /delete/i }));

      // Then: Task is removed
      await waitFor(() => {
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      });
      
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should handle deleting all tasks', async () => {
      // Given: Three tasks exist
      expect(screen.getAllByRole('listitem')).toHaveLength(3);

      // When: User deletes all tasks one by one
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      
      for (let i = 0; i < 3; i++) {
        const currentDeleteButtons = screen.getAllByRole('button', { name: /delete/i });
        await userEvent.click(currentDeleteButtons[0]);
        
        // Confirm deletion
        await waitFor(() => {
          expect(screen.getByRole('dialog')).toBeInTheDocument();
        });
        
        await userEvent.click(screen.getByRole('button', { name: /delete/i }));
        
        await waitFor(() => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });
      }

      // Then: Empty state is displayed
      await waitFor(() => {
        expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
        expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
      });

      // Verify localStorage is cleared
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(0);
    });

    it('should handle deletion when storage fails', async () => {
      // Given: Task exists but storage will fail
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn().mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const deleteButton = screen.getByRole('button', { name: /delete.*buy groceries/i });

      // When: User tries to delete task
      await userEvent.click(deleteButton);
      
      // Confirm deletion
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      await userEvent.click(screen.getByRole('button', { name: /delete/i }));

      // Then: UI still updates (optimistic update)
      await waitFor(() => {
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      });

      // And error notification is shown
      expect(screen.getByText(/failed to save/i)).toBeInTheDocument();

      // Restore localStorage
      localStorage.setItem = originalSetItem;
    });

    it('should update task indices correctly after deletion', async () => {
      // Given: Tasks have sequential positions
      const initialTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(initialTasks).toHaveLength(3);

      // When: User deletes middle task
      const deleteButton = screen.getByRole('button', { name: /delete.*walk the dog/i });
      await userEvent.click(deleteButton);
      
      // Confirm deletion
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      await userEvent.click(screen.getByRole('button', { name: /delete/i }));

      // Then: Remaining tasks have correct positions
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
      });

      const listItems = screen.getAllByRole('listitem');
      expect(listItems[0]).toHaveTextContent('Buy groceries');
      expect(listItems[1]).toHaveTextContent('Do laundry');

      // Verify accessibility attributes are updated
      expect(listItems[0]).toHaveAttribute('aria-posinset', '1');
      expect(listItems[0]).toHaveAttribute('aria-setsize', '2');
      expect(listItems[1]).toHaveAttribute('aria-posinset', '2');
      expect(listItems[1]).toHaveAttribute('aria-setsize', '2');
    });

    it('should persist deletion across browser refresh', async () => {
      // Given: Task is deleted
      const deleteButton = screen.getByRole('button', { name: /delete.*buy groceries/i });
      await userEvent.click(deleteButton);
      
      // Confirm deletion
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      await userEvent.click(screen.getByRole('button', { name: /delete/i }));

      await waitFor(() => {
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      });

      // When: Component is re-rendered (simulating browser refresh)
      render(<TodoApp />);

      // Then: Deleted task remains deleted
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
      });

      expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
      expect(screen.getByText('Walk the dog')).toBeInTheDocument();
      expect(screen.getByText('Do laundry')).toBeInTheDocument();
    });
  });
});