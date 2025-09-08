/**
 * TaskList Component Contract Tests
 * 
 * Tests the TaskList component contract based on ui-components.ts specification.
 * These tests MUST FAIL initially as required by TDD (RED phase).
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskList } from '@/components/TaskList';
import { 
  Task, 
  TaskListProps 
} from '@/specs/001-todo/contracts/ui-components';

// Mock task data
const mockTasks: Task[] = [
  {
    id: '123e4567-e89b-12d3-a456-426614174000',
    text: 'First task',
    completed: false,
    createdAt: new Date('2025-01-01T10:00:00Z'),
    updatedAt: new Date('2025-01-01T10:00:00Z'),
  },
  {
    id: '123e4567-e89b-12d3-a456-426614174001',
    text: 'Second task',
    completed: true,
    createdAt: new Date('2025-01-01T09:00:00Z'),
    updatedAt: new Date('2025-01-01T11:00:00Z'),
  },
  {
    id: '123e4567-e89b-12d3-a456-426614174002',
    text: 'Third task',
    completed: false,
    createdAt: new Date('2025-01-01T08:00:00Z'),
    updatedAt: new Date('2025-01-01T08:00:00Z'),
  },
];

describe('TaskList Contract Tests', () => {
  let mockOnToggle: jest.Mock;
  let mockOnDelete: jest.Mock;

  beforeEach(() => {
    mockOnToggle = jest.fn();
    mockOnDelete = jest.fn();
  });

  describe('Basic Props Contract', () => {
    test('should accept required TaskListProps', () => {
      const props: TaskListProps = {
        tasks: mockTasks,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
      };

      render(<TaskList {...props} />);
      
      expect(screen.getByText('First task')).toBeInTheDocument();
      expect(screen.getByText('Second task')).toBeInTheDocument();
      expect(screen.getByText('Third task')).toBeInTheDocument();
    });

    test('should accept optional loading prop', () => {
      const props: TaskListProps = {
        tasks: mockTasks,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
        loading: true,
      };

      render(<TaskList {...props} />);
      
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    test('should accept optional error prop', () => {
      const props: TaskListProps = {
        tasks: mockTasks,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
        error: 'Failed to load tasks',
      };

      render(<TaskList {...props} />);
      
      expect(screen.getByText('Failed to load tasks')).toBeInTheDocument();
    });
  });

  describe('Task Rendering Contract', () => {
    test('should render all provided tasks', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByText('First task')).toBeInTheDocument();
      expect(screen.getByText('Second task')).toBeInTheDocument();
      expect(screen.getByText('Third task')).toBeInTheDocument();
    });

    test('should render tasks in provided order', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const taskItems = screen.getAllByRole('checkbox');
      expect(taskItems).toHaveLength(3);
      
      // Check order by getting parent containers
      const firstTaskContainer = taskItems[0].closest('[data-testid]');
      const secondTaskContainer = taskItems[1].closest('[data-testid]');
      const thirdTaskContainer = taskItems[2].closest('[data-testid]');

      expect(within(firstTaskContainer!).getByText('First task')).toBeInTheDocument();
      expect(within(secondTaskContainer!).getByText('Second task')).toBeInTheDocument();
      expect(within(thirdTaskContainer!).getByText('Third task')).toBeInTheDocument();
    });

    test('should render empty list when no tasks provided', () => {
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByText(/no tasks/i)).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    test('should render task completion states correctly', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      
      expect(checkboxes[0]).not.toBeChecked(); // First task
      expect(checkboxes[1]).toBeChecked();     // Second task (completed)
      expect(checkboxes[2]).not.toBeChecked(); // Third task
    });
  });

  describe('Loading State Contract', () => {
    test('should show loading indicator when loading is true', () => {
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          loading={true}
        />
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });

    test('should hide task list when loading', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          loading={true}
        />
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    test('should show tasks when loading is false', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          loading={false}
        />
      );

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
      expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    });
  });

  describe('Error State Contract', () => {
    test('should display error message when error prop is provided', () => {
      const errorMessage = 'Failed to load tasks from storage';
      
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          error={errorMessage}
        />
      );

      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('should show retry button when error occurs', () => {
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          error="Something went wrong"
        />
      );

      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    test('should hide task list when error is displayed', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          error="Error occurred"
        />
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    test('should clear error state takes precedence over loading', () => {
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          loading={true}
          error="Error message"
        />
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  describe('Event Delegation Contract', () => {
    test('should propagate onToggle events from child TaskItems', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      await user.click(firstCheckbox);

      expect(mockOnToggle).toHaveBeenCalledWith(mockTasks[0].id);
      expect(mockOnToggle).toHaveBeenCalledTimes(1);
    });

    test('should propagate onDelete events from child TaskItems', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await user.click(deleteButtons[1]); // Delete second task

      expect(mockOnDelete).toHaveBeenCalledWith(mockTasks[1].id);
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });

    test('should handle multiple rapid events', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      
      // Rapid toggle events
      await user.click(checkboxes[0]);
      await user.click(checkboxes[1]);
      await user.click(checkboxes[2]);

      expect(mockOnToggle).toHaveBeenCalledTimes(3);
      expect(mockOnToggle).toHaveBeenNthCalledWith(1, mockTasks[0].id);
      expect(mockOnToggle).toHaveBeenNthCalledWith(2, mockTasks[1].id);
      expect(mockOnToggle).toHaveBeenNthCalledWith(3, mockTasks[2].id);
    });
  });

  describe('Accessibility Contract', () => {
    test('should have proper list semantics', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const list = screen.getByRole('list');
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(3);
    });

    test('should announce task count for screen readers', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByLabelText(/3 tasks/i)).toBeInTheDocument();
    });

    test('should provide aria-live region for dynamic updates', () => {
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    test('should support keyboard navigation between tasks', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskList 
          tasks={mockTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      const secondCheckbox = screen.getAllByRole('checkbox')[1];

      firstCheckbox.focus();
      await user.keyboard('{Tab}');
      
      expect(document.activeElement).not.toBe(firstCheckbox);
    });

    test('should provide proper aria labels for empty state', () => {
      render(
        <TaskList 
          tasks={[]} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByRole('region', { name: /empty task list/i })).toBeInTheDocument();
    });
  });

  describe('Performance Contract', () => {
    test('should handle large number of tasks efficiently', () => {
      const largeTasks: Task[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: i % 2 === 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const startTime = performance.now();
      
      render(
        <TaskList 
          tasks={largeTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render within reasonable time (less than 500ms for CI environments)
      expect(renderTime).toBeLessThan(500);
      expect(screen.getAllByRole('checkbox')).toHaveLength(1000);
    });

    test('should implement virtualization for large lists', () => {
      const largeTasks: Task[] = Array.from({ length: 10000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      render(
        <TaskList 
          tasks={largeTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      // Should only render visible items + buffer
      const renderedCheckboxes = screen.getAllByRole('checkbox');
      expect(renderedCheckboxes.length).toBeLessThan(100); // Virtualized
      
      // Should show virtualization message
      expect(screen.getByText(/virtualized/i)).toBeInTheDocument();
    });
  });

  describe('Edge Cases Contract', () => {
    test('should handle tasks with identical texts', () => {
      const duplicateTasks: Task[] = [
        {
          id: 'task-1',
          text: 'Duplicate task',
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'task-2',
          text: 'Duplicate task',
          completed: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      render(
        <TaskList 
          tasks={duplicateTasks} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const taskTexts = screen.getAllByText('Duplicate task');
      expect(taskTexts).toHaveLength(2);
      
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[0]).not.toBeChecked();
      expect(checkboxes[1]).toBeChecked();
    });

    test('should handle null/undefined tasks gracefully', () => {
      const tasksWithNulls = mockTasks.filter(Boolean);
      
      expect(() => {
        render(
          <TaskList 
            tasks={tasksWithNulls} 
            onToggle={mockOnToggle} 
            onDelete={mockOnDelete} 
          />
        );
      }).not.toThrow();
    });

    test('should handle malformed task objects', () => {
      const malformedTasks = [
        {
          id: 'valid-task',
          text: 'Valid task',
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        // This should be filtered out or handled gracefully
        {} as Task,
      ];

      expect(() => {
        render(
          <TaskList 
            tasks={malformedTasks} 
            onToggle={mockOnToggle} 
            onDelete={mockOnDelete} 
          />
        );
      }).not.toThrow();

      // Should only render the valid task
      expect(screen.getByText('Valid task')).toBeInTheDocument();
      expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    });
  });
});