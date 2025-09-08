/**
 * TaskItem Component Contract Tests
 * 
 * Tests the TaskItem component contract based on ui-components.ts specification.
 * These tests MUST FAIL initially as required by TDD (RED phase).
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskItem } from '@/components/TaskItem';
import { 
  Task, 
  TaskItemProps, 
  AccessibleTaskItemProps 
} from '@/specs/001-todo/contracts/ui-components';

// Mock task data
const mockTask: Task = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  text: 'Test task text',
  completed: false,
  createdAt: new Date('2025-01-01T10:00:00Z'),
  updatedAt: new Date('2025-01-01T10:00:00Z'),
};

const mockCompletedTask: Task = {
  ...mockTask,
  id: '123e4567-e89b-12d3-a456-426614174001',
  completed: true,
  updatedAt: new Date('2025-01-01T11:00:00Z'),
};

describe('TaskItem Contract Tests', () => {
  let mockOnToggle: jest.Mock;
  let mockOnDelete: jest.Mock;
  let mockOnEdit: jest.Mock;

  beforeEach(() => {
    mockOnToggle = jest.fn();
    mockOnDelete = jest.fn();
    mockOnEdit = jest.fn();
  });

  describe('Basic Props Contract', () => {
    test('should accept required TaskItemProps', () => {
      const props: TaskItemProps = {
        task: mockTask,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
      };

      render(<TaskItem {...props} />);
      
      expect(screen.getByText('Test task text')).toBeInTheDocument();
    });

    test('should accept optional onEdit prop', () => {
      const props: TaskItemProps = {
        task: mockTask,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
        onEdit: mockOnEdit,
      };

      render(<TaskItem {...props} />);
      
      expect(screen.getByText('Test task text')).toBeInTheDocument();
    });
  });

  describe('Task Rendering Contract', () => {
    test('should render task text', () => {
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByText('Test task text')).toBeInTheDocument();
    });

    test('should render uncompleted task state', () => {
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).not.toBeChecked();
    });

    test('should render completed task state', () => {
      render(
        <TaskItem 
          task={mockCompletedTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toBeChecked();
    });

    test('should apply completed styling for completed tasks', () => {
      render(
        <TaskItem 
          task={mockCompletedTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const taskText = screen.getByText('Test task text');
      expect(taskText).toHaveClass('line-through');
    });
  });

  describe('Event Handlers Contract', () => {
    test('should call onToggle when checkbox is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox');
      await user.click(checkbox);

      expect(mockOnToggle).toHaveBeenCalledWith(mockTask.id);
      expect(mockOnToggle).toHaveBeenCalledTimes(1);
    });

    test('should call onDelete when delete button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const deleteButton = screen.getByRole('button', { name: /delete/i });
      await user.click(deleteButton);

      expect(mockOnDelete).toHaveBeenCalledWith(mockTask.id);
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });

    test('should call onEdit when edit functionality is triggered', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      );

      // Assuming double-click to edit or edit button
      const taskText = screen.getByText('Test task text');
      await user.dblClick(taskText);

      // Should show edit input
      const editInput = screen.getByDisplayValue('Test task text');
      await user.clear(editInput);
      await user.type(editInput, 'Updated task text');
      await user.keyboard('{Enter}');

      expect(mockOnEdit).toHaveBeenCalledWith(mockTask.id, 'Updated task text');
    });
  });

  describe('Accessibility Contract', () => {
    test('should have proper ARIA labels for checkbox', () => {
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox', { 
        name: /mark.*test task text.*as.*complete/i 
      });
      expect(checkbox).toBeInTheDocument();
    });

    test('should have proper ARIA labels for delete button', () => {
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const deleteButton = screen.getByRole('button', { 
        name: /delete.*test task text/i 
      });
      expect(deleteButton).toBeInTheDocument();
    });

    test('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox');
      
      // Tab to checkbox and activate with Space
      checkbox.focus();
      await user.keyboard(' ');

      expect(mockOnToggle).toHaveBeenCalledWith(mockTask.id);
    });

    test('should handle Enter key for toggle', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const checkbox = screen.getByRole('checkbox');
      
      checkbox.focus();
      await user.keyboard('{Enter}');

      expect(mockOnToggle).toHaveBeenCalledWith(mockTask.id);
    });

    test('should accept AccessibleTaskItemProps with index', () => {
      const props: AccessibleTaskItemProps = {
        task: mockTask,
        onToggle: mockOnToggle,
        onDelete: mockOnDelete,
        index: 0,
        ariaLabel: 'First task item',
        tabIndex: 0,
      };

      render(<TaskItem {...props} />);
      
      expect(screen.getByText('Test task text')).toBeInTheDocument();
    });

    test('should announce position for screen readers when index provided', () => {
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete}
          index={2}
        />
      );

      expect(screen.getByText('Test task text')).toHaveAccessibleDescription(/item 3 of/i);
    });
  });

  describe('Edge Cases Contract', () => {
    test('should handle empty task text', () => {
      const emptyTask: Task = {
        ...mockTask,
        text: '',
      };

      render(
        <TaskItem 
          task={emptyTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    test('should handle very long task text', () => {
      const longTextTask: Task = {
        ...mockTask,
        text: 'A'.repeat(500), // Maximum length from validation
      };

      render(
        <TaskItem 
          task={longTextTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      expect(screen.getByText('A'.repeat(500))).toBeInTheDocument();
    });

    test('should handle task with special characters', () => {
      const specialCharTask: Task = {
        ...mockTask,
        text: 'Task with <script>alert("xss")</script> & "quotes" & emojis 🎉',
      };

      render(
        <TaskItem 
          task={specialCharTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      // Should render safely without executing scripts
      expect(screen.getByText(/Task with.*script.*alert.*xss.*script.*quotes.*emojis/)).toBeInTheDocument();
    });

    test('should prevent multiple rapid clicks', async () => {
      const user = userEvent.setup();
      
      render(
        <TaskItem 
          task={mockTask} 
          onToggle={mockOnToggle} 
          onDelete={mockOnDelete} 
        />
      );

      const deleteButton = screen.getByRole('button', { name: /delete/i });
      
      // Rapid clicks should be debounced
      await user.click(deleteButton);
      await user.click(deleteButton);
      await user.click(deleteButton);

      // Should only call once due to debouncing
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Handling Contract', () => {
    test('should handle callback errors gracefully', async () => {
      const user = userEvent.setup();
      const errorOnToggle = jest.fn().mockImplementation(() => {
        throw new Error('Toggle failed');
      });

      // Should not crash the component
      expect(() => {
        render(
          <TaskItem 
            task={mockTask} 
            onToggle={errorOnToggle} 
            onDelete={mockOnDelete} 
          />
        );
      }).not.toThrow();

      const checkbox = screen.getByRole('checkbox');
      
      // Should handle error gracefully
      await expect(user.click(checkbox)).resolves.not.toThrow();
    });
  });
});