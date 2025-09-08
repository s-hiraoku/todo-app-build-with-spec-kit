/**
 * Integration Test: View Multiple Tasks
 * Based on quickstart.md Scenario 3
 * 
 * Given: Multiple tasks exist with mixed completion status
 * When: User views the task list
 * Then: All tasks display with correct completion indicators
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: View Multiple Tasks', () => {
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

  describe('Given: Multiple tasks exist with mixed completion status', () => {
    beforeEach(async () => {
      // Setup: Create multiple tasks with mixed status
      render(<TodoApp />);
      
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      // Create first task
      await userEvent.type(taskInput, 'Buy groceries');
      await userEvent.click(submitButton);
      
      // Create second task
      await userEvent.type(taskInput, 'Walk the dog');
      await userEvent.click(submitButton);
      
      // Create third task
      await userEvent.type(taskInput, 'Do laundry');
      await userEvent.click(submitButton);
      
      // Create fourth task
      await userEvent.type(taskInput, 'Pay bills');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(4);
      });

      // Complete second and fourth tasks
      const checkboxes = screen.getAllByRole('checkbox');
      await userEvent.click(checkboxes[1]); // Complete "Walk the dog"
      await userEvent.click(checkboxes[3]); // Complete "Pay bills"

      await waitFor(() => {
        expect(checkboxes[1]).toBeChecked();
        expect(checkboxes[3]).toBeChecked();
      });
    });

    it('should display all tasks with correct completion indicators', async () => {
      // When: User views the task list (already rendered in beforeEach)
      const startTime = performance.now();
      
      // Then: All tasks display with correct completion indicators
      const listItems = screen.getAllByRole('listitem');
      const checkboxes = screen.getAllByRole('checkbox');

      expect(listItems).toHaveLength(4);

      // Verify first task (incomplete)
      expect(listItems[0]).toHaveTextContent('Buy groceries');
      expect(checkboxes[0]).not.toBeChecked();
      expect(screen.getByText('Buy groceries')).not.toHaveClass('line-through');
      expect(listItems[0]).toHaveAttribute('aria-label', 'Incomplete task: Buy groceries');

      // Verify second task (completed)
      expect(listItems[1]).toHaveTextContent('Walk the dog');
      expect(checkboxes[1]).toBeChecked();
      expect(screen.getByText('Walk the dog')).toHaveClass('line-through', 'text-gray-500');
      expect(listItems[1]).toHaveAttribute('aria-label', 'Completed task: Walk the dog');
      expect(listItems[1]).toHaveClass('opacity-75');

      // Verify third task (incomplete)
      expect(listItems[2]).toHaveTextContent('Do laundry');
      expect(checkboxes[2]).not.toBeChecked();
      expect(screen.getByText('Do laundry')).not.toHaveClass('line-through');
      expect(listItems[2]).toHaveAttribute('aria-label', 'Incomplete task: Do laundry');

      // Verify fourth task (completed)
      expect(listItems[3]).toHaveTextContent('Pay bills');
      expect(checkboxes[3]).toBeChecked();
      expect(screen.getByText('Pay bills')).toHaveClass('line-through', 'text-gray-500');
      expect(listItems[3]).toHaveAttribute('aria-label', 'Completed task: Pay bills');
      expect(listItems[3]).toHaveClass('opacity-75');

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Verify performance requirement (<100ms for view operations)
      expect(renderTime).toBeLessThan(100);
    });

    it('should maintain correct task order regardless of completion status', async () => {
      // When: User views the task list
      const listItems = screen.getAllByRole('listitem');

      // Then: Tasks are displayed in creation order
      expect(listItems[0]).toHaveTextContent('Buy groceries');
      expect(listItems[1]).toHaveTextContent('Walk the dog');
      expect(listItems[2]).toHaveTextContent('Do laundry');
      expect(listItems[3]).toHaveTextContent('Pay bills');

      // Verify completion status doesn't affect order
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[0]).not.toBeChecked(); // First - incomplete
      expect(checkboxes[1]).toBeChecked();     // Second - completed
      expect(checkboxes[2]).not.toBeChecked(); // Third - incomplete
      expect(checkboxes[3]).toBeChecked();     // Fourth - completed
    });

    it('should display task count and completion summary', async () => {
      // When: User views the task list
      
      // Then: Summary information is displayed
      expect(screen.getByText('4 tasks total')).toBeInTheDocument();
      expect(screen.getByText('2 completed, 2 remaining')).toBeInTheDocument();
      
      // Verify progress indicator
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '50');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      expect(progressBar).toHaveAttribute('aria-label', '50% of tasks completed');
    });

    it('should handle keyboard navigation through task list', async () => {
      // Given: Task list is rendered
      const checkboxes = screen.getAllByRole('checkbox');
      
      // When: User navigates with Tab key
      checkboxes[0].focus();
      expect(checkboxes[0]).toHaveFocus();

      // Navigate to next task
      await userEvent.tab();
      expect(screen.getByRole('button', { name: /delete.*buy groceries/i })).toHaveFocus();

      await userEvent.tab();
      expect(checkboxes[1]).toHaveFocus();

      // Navigate to next task
      await userEvent.tab();
      expect(screen.getByRole('button', { name: /delete.*walk the dog/i })).toHaveFocus();

      // Then: All interactive elements are accessible via keyboard
      expect(document.activeElement).toBe(screen.getByRole('button', { name: /delete.*walk the dog/i }));
    });

    it('should handle large number of tasks efficiently', async () => {
      // Given: Create many additional tasks
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      const startTime = performance.now();
      
      // Add 96 more tasks to reach 100 total
      for (let i = 5; i <= 100; i++) {
        await userEvent.type(taskInput, `Task ${i}`);
        await userEvent.click(submitButton);
      }

      const endTime = performance.now();
      const creationTime = endTime - startTime;

      // When: All tasks are displayed
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(100);
      });

      // Then: Performance remains acceptable
      expect(creationTime).toBeLessThan(10000); // Allow 10s for 100 tasks

      // Verify UI responsiveness
      const viewStartTime = performance.now();
      const firstTask = screen.getByText('Buy groceries');
      const lastTask = screen.getByText('Task 100');
      const viewEndTime = performance.now();
      const viewTime = viewEndTime - viewStartTime;

      expect(firstTask).toBeInTheDocument();
      expect(lastTask).toBeInTheDocument();
      expect(viewTime).toBeLessThan(100);
    });

    it('should preserve task visibility across browser refresh', async () => {
      // Given: Tasks are created and some completed (from beforeEach)
      const initialTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(initialTasks).toHaveLength(4);

      // When: Component is re-rendered (simulating browser refresh)
      render(<TodoApp />);

      // Then: All tasks are restored with correct status
      await waitFor(() => {
        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(4);
      });

      const checkboxes = screen.getAllByRole('checkbox');
      
      // Verify task states are preserved
      expect(checkboxes[0]).not.toBeChecked(); // Buy groceries
      expect(checkboxes[1]).toBeChecked();     // Walk the dog
      expect(checkboxes[2]).not.toBeChecked(); // Do laundry
      expect(checkboxes[3]).toBeChecked();     // Pay bills

      // Verify styling is restored
      expect(screen.getByText('Buy groceries')).not.toHaveClass('line-through');
      expect(screen.getByText('Walk the dog')).toHaveClass('line-through');
      expect(screen.getByText('Do laundry')).not.toHaveClass('line-through');
      expect(screen.getByText('Pay bills')).toHaveClass('line-through');
    });

    it('should handle filtering by completion status', async () => {
      // Given: Mixed completion status tasks exist
      
      // When: User clicks "Show completed only" filter
      const filterButton = screen.getByRole('button', { name: /show completed/i });
      await userEvent.click(filterButton);

      // Then: Only completed tasks are visible
      await waitFor(() => {
        const visibleTasks = screen.getAllByRole('listitem');
        expect(visibleTasks).toHaveLength(2);
        expect(screen.getByText('Walk the dog')).toBeVisible();
        expect(screen.getByText('Pay bills')).toBeVisible();
        expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
        expect(screen.queryByText('Do laundry')).not.toBeInTheDocument();
      });

      // When: User clicks "Show incomplete only" filter
      const incompleteFilter = screen.getByRole('button', { name: /show incomplete/i });
      await userEvent.click(incompleteFilter);

      // Then: Only incomplete tasks are visible
      await waitFor(() => {
        const visibleTasks = screen.getAllByRole('listitem');
        expect(visibleTasks).toHaveLength(2);
        expect(screen.getByText('Buy groceries')).toBeVisible();
        expect(screen.getByText('Do laundry')).toBeVisible();
        expect(screen.queryByText('Walk the dog')).not.toBeInTheDocument();
        expect(screen.queryByText('Pay bills')).not.toBeInTheDocument();
      });

      // When: User clicks "Show all" filter
      const allFilter = screen.getByRole('button', { name: /show all/i });
      await userEvent.click(allFilter);

      // Then: All tasks are visible again
      await waitFor(() => {
        const visibleTasks = screen.getAllByRole('listitem');
        expect(visibleTasks).toHaveLength(4);
      });
    });

    it('should display empty state when no tasks match filter', async () => {
      // Given: All tasks are marked as incomplete
      const checkboxes = screen.getAllByRole('checkbox');
      
      // Complete all tasks first, then uncomplete them
      for (const checkbox of checkboxes) {
        if (checkbox.checked) {
          await userEvent.click(checkbox);
        }
      }

      await waitFor(() => {
        const updatedCheckboxes = screen.getAllByRole('checkbox');
        updatedCheckboxes.forEach(checkbox => {
          expect(checkbox).not.toBeChecked();
        });
      });

      // When: User filters to show completed tasks only
      const filterButton = screen.getByRole('button', { name: /show completed/i });
      await userEvent.click(filterButton);

      // Then: Empty state is displayed
      expect(screen.getByText(/no completed tasks/i)).toBeInTheDocument();
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });
  });
});