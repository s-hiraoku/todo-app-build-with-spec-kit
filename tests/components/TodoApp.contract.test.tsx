/**
 * TodoApp Component Contract Tests
 * 
 * Tests the TodoApp component contract based on ui-components.ts specification.
 * These tests MUST FAIL initially as required by TDD (RED phase).
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoApp } from '@/components/TodoApp';
import { 
  Task, 
  TodoAppProps,
  TaskFilter,
  ComponentState
} from '@/specs/001-todo/contracts/ui-components';

// Mock localStorage for testing
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
  };
})();

// Mock task service for testing
jest.mock('@/lib/todo-lib', () => ({
  TaskService: jest.fn().mockImplementation(() => ({
    getTasks: jest.fn().mockResolvedValue([]),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
    toggleTask: jest.fn(),
  })),
}));

// Mock initial tasks
const mockInitialTasks: Task[] = [
  {
    id: '123e4567-e89b-12d3-a456-426614174000',
    text: 'Initial task 1',
    completed: false,
    createdAt: new Date('2025-01-01T10:00:00Z'),
    updatedAt: new Date('2025-01-01T10:00:00Z'),
  },
  {
    id: '123e4567-e89b-12d3-a456-426614174001',
    text: 'Initial task 2',
    completed: true,
    createdAt: new Date('2025-01-01T09:00:00Z'),
    updatedAt: new Date('2025-01-01T11:00:00Z'),
  },
];

describe('TodoApp Contract Tests', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });
    mockLocalStorage.clear();
    jest.clearAllMocks();
  });

  describe('Basic Props Contract', () => {
    test('should accept minimal TodoAppProps without initial tasks', () => {
      const props: TodoAppProps = {};

      render(<TodoApp {...props} />);
      
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByText(/todo/i)).toBeInTheDocument();
    });

    test('should accept optional initialTasks prop', () => {
      const props: TodoAppProps = {
        initialTasks: mockInitialTasks,
      };

      render(<TodoApp {...props} />);
      
      expect(screen.getByText('Initial task 1')).toBeInTheDocument();
      expect(screen.getByText('Initial task 2')).toBeInTheDocument();
    });
  });

  describe('Application Structure Contract', () => {
    test('should render main application components', () => {
      render(<TodoApp />);
      
      // Should have main container
      expect(screen.getByRole('main')).toBeInTheDocument();
      
      // Should have header/title
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      
      // Should have task input component
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      
      // Should have task list area
      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    test('should render task input component', () => {
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      const addButton = screen.getByRole('button', { name: /add/i });
      
      expect(input).toBeInTheDocument();
      expect(addButton).toBeInTheDocument();
    });

    test('should render task list component', () => {
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      expect(screen.getByRole('list')).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    test('should render task filters/controls', () => {
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      expect(screen.getByRole('button', { name: /all/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /active/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /completed/i })).toBeInTheDocument();
    });
  });

  describe('State Management Contract', () => {
    test('should initialize with empty state when no initial tasks', async () => {
      render(<TodoApp />);
      
      await waitFor(() => {
        expect(screen.getByText(/no tasks/i)).toBeInTheDocument();
      });
    });

    test('should initialize with provided initial tasks', () => {
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      expect(screen.getByText('Initial task 1')).toBeInTheDocument();
      expect(screen.getByText('Initial task 2')).toBeInTheDocument();
    });

    test('should load tasks from localStorage on mount', async () => {
      // Pre-populate localStorage
      mockLocalStorage.setItem('todo-tasks', JSON.stringify(mockInitialTasks));
      
      render(<TodoApp />);
      
      await waitFor(() => {
        expect(screen.getByText('Initial task 1')).toBeInTheDocument();
        expect(screen.getByText('Initial task 2')).toBeInTheDocument();
      });
    });

    test('should maintain component state correctly', async () => {
      render(<TodoApp />);
      
      // Should start in loading state
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      
      // Should transition to loaded state
      await waitFor(() => {
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
      });
    });
  });

  describe('Task Creation Contract', () => {
    test('should create new task when input is submitted', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'New task from input');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByText('New task from input')).toBeInTheDocument();
      });
    });

    test('should add task to the list when created', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Third task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(screen.getByText('Third task')).toBeInTheDocument();
      });
    });

    test('should save tasks to localStorage when created', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Persisted task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'todo-tasks',
          expect.stringContaining('Persisted task')
        );
      });
    });
  });

  describe('Task Toggle Contract', () => {
    test('should toggle task completion state', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      
      expect(firstCheckbox).not.toBeChecked();
      
      await user.click(firstCheckbox);
      
      await waitFor(() => {
        expect(firstCheckbox).toBeChecked();
      });
    });

    test('should update visual state when task is toggled', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const firstTask = screen.getByText('Initial task 1');
      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      
      expect(firstTask).not.toHaveClass('line-through');
      
      await user.click(firstCheckbox);
      
      await waitFor(() => {
        expect(firstTask).toHaveClass('line-through');
      });
    });

    test('should persist toggle state to localStorage', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      
      await user.click(firstCheckbox);
      
      await waitFor(() => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'todo-tasks',
          expect.stringContaining('"completed":true')
        );
      });
    });
  });

  describe('Task Deletion Contract', () => {
    test('should delete task when delete button is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      
      await user.click(deleteButtons[0]);
      
      await waitFor(() => {
        expect(screen.queryByText('Initial task 1')).not.toBeInTheDocument();
        expect(screen.getAllByRole('listitem')).toHaveLength(1);
      });
    });

    test('should show confirmation dialog for task deletion', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      
      await user.click(deleteButtons[0]);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    });

    test('should persist deletion to localStorage', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      
      await user.click(deleteButtons[0]);
      
      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'todo-tasks',
          expect.not.stringContaining('Initial task 1')
        );
      });
    });
  });

  describe('Task Filtering Contract', () => {
    test('should filter tasks by all', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const allButton = screen.getByRole('button', { name: /all/i });
      await user.click(allButton);
      
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(screen.getByText('Initial task 1')).toBeInTheDocument();
      expect(screen.getByText('Initial task 2')).toBeInTheDocument();
    });

    test('should filter tasks by active status', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const activeButton = screen.getByRole('button', { name: /active/i });
      await user.click(activeButton);
      
      expect(screen.getAllByRole('listitem')).toHaveLength(1);
      expect(screen.getByText('Initial task 1')).toBeInTheDocument();
      expect(screen.queryByText('Initial task 2')).not.toBeInTheDocument();
    });

    test('should filter tasks by completed status', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const completedButton = screen.getByRole('button', { name: /completed/i });
      await user.click(completedButton);
      
      expect(screen.getAllByRole('listitem')).toHaveLength(1);
      expect(screen.queryByText('Initial task 1')).not.toBeInTheDocument();
      expect(screen.getByText('Initial task 2')).toBeInTheDocument();
    });

    test('should show task counts for each filter', async () => {
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      expect(screen.getByText(/2.*total/i)).toBeInTheDocument();
      expect(screen.getByText(/1.*active/i)).toBeInTheDocument();
      expect(screen.getByText(/1.*completed/i)).toBeInTheDocument();
    });

    test('should update task counts when tasks change', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const input = screen.getByRole('textbox');
      await user.type(input, 'New active task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByText(/3.*total/i)).toBeInTheDocument();
        expect(screen.getByText(/2.*active/i)).toBeInTheDocument();
        expect(screen.getByText(/1.*completed/i)).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling Contract', () => {
    test('should handle localStorage quota exceeded error', async () => {
      const user = userEvent.setup();
      
      // Mock quota exceeded error
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new DOMException('QuotaExceededError');
      });
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      await user.type(input, 'Task causing quota error');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/storage.*full/i)).toBeInTheDocument();
      });
    });

    test('should handle localStorage unavailable error', async () => {
      // Mock localStorage being unavailable
      Object.defineProperty(window, 'localStorage', {
        value: null,
        writable: true,
      });
      
      render(<TodoApp />);
      
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/storage.*unavailable/i)).toBeInTheDocument();
      });
    });

    test('should show error state when task operations fail', async () => {
      const user = userEvent.setup();
      
      // Mock service to throw error
      const { TaskService } = require('@/lib/todo-lib');
      TaskService.mockImplementation(() => ({
        createTask: jest.fn().mockRejectedValue(new Error('Service error')),
        getTasks: jest.fn().mockResolvedValue([]),
      }));
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      await user.type(input, 'Failing task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/failed.*create/i)).toBeInTheDocument();
      });
    });

    test('should provide retry functionality for failed operations', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp error="Initial error" />);
      
      const retryButton = screen.getByRole('button', { name: /retry/i });
      expect(retryButton).toBeInTheDocument();
      
      await user.click(retryButton);
      
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility Contract', () => {
    test('should have proper heading structure', () => {
      render(<TodoApp />);
      
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent(/todo/i);
    });

    test('should have proper landmark regions', () => {
      render(<TodoApp />);
      
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('form')).toBeInTheDocument();
      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    test('should announce task count changes', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const input = screen.getByRole('textbox');
      await user.type(input, 'Announced task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        const announcement = screen.getByRole('status');
        expect(announcement).toHaveTextContent(/added.*task/i);
      });
    });

    test('should support keyboard navigation throughout app', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      const input = screen.getByRole('textbox');
      input.focus();
      
      // Should be able to tab through all interactive elements
      await user.keyboard('{Tab}'); // To add button
      await user.keyboard('{Tab}'); // To first checkbox
      await user.keyboard('{Tab}'); // To first delete button
      await user.keyboard('{Tab}'); // To filter buttons
      
      expect(document.activeElement).not.toBe(input);
    });

    test('should have proper focus management', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Focus test task');
      await user.keyboard('{Enter}');
      
      // Focus should return to input after adding task
      await waitFor(() => {
        expect(input).toHaveFocus();
      });
    });
  });

  describe('Performance Contract', () => {
    test('should render efficiently with large number of tasks', () => {
      const largeTasks: Task[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: i % 2 === 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const startTime = performance.now();
      
      render(<TodoApp initialTasks={largeTasks} />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render within reasonable time
      expect(renderTime).toBeLessThan(200);
    });

    test('should implement virtualization for performance', () => {
      const largeTasks: Task[] = Array.from({ length: 10000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      render(<TodoApp initialTasks={largeTasks} />);

      // Should only render visible items
      const renderedItems = screen.getAllByRole('listitem');
      expect(renderedItems.length).toBeLessThan(100);
    });

    test('should debounce localStorage operations', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp />);
      
      const input = screen.getByRole('textbox');
      
      // Rapid task creation
      await user.type(input, 'Task 1');
      await user.keyboard('{Enter}');
      await user.type(input, 'Task 2');
      await user.keyboard('{Enter}');
      await user.type(input, 'Task 3');
      await user.keyboard('{Enter}');
      
      // Should debounce localStorage writes
      await waitFor(() => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Integration Contract', () => {
    test('should integrate all components correctly', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp />);
      
      // Create task via input
      const input = screen.getByRole('textbox');
      await user.type(input, 'Integration test task');
      await user.keyboard('{Enter}');
      
      // Verify task appears in list
      await waitFor(() => {
        expect(screen.getByText('Integration test task')).toBeInTheDocument();
      });
      
      // Toggle task
      const checkbox = screen.getByRole('checkbox');
      await user.click(checkbox);
      
      await waitFor(() => {
        expect(checkbox).toBeChecked();
      });
      
      // Filter to show only completed
      const completedButton = screen.getByRole('button', { name: /completed/i });
      await user.click(completedButton);
      
      expect(screen.getByText('Integration test task')).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(1);
    });

    test('should maintain data consistency across operations', async () => {
      const user = userEvent.setup();
      
      render(<TodoApp initialTasks={mockInitialTasks} />);
      
      // Count initial tasks
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      
      // Add a task
      const input = screen.getByRole('textbox');
      await user.type(input, 'Consistency test');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
      });
      
      // Delete a task
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await user.click(deleteButtons[0]);
      
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
      });
    });
  });
});