/**
 * Integration Test: Empty Task Prevention
 * Based on quickstart.md Edge Case Testing
 * 
 * Expected: Input validation prevents empty task creation
 * Also tests large task text and other validation scenarios
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import TodoApp from '../../src/components/TodoApp';

describe('Integration: Task Validation', () => {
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

  describe('Empty Task Prevention', () => {
    beforeEach(() => {
      render(<TodoApp />);
    });

    it('should prevent empty task creation via button click', async () => {
      // Given: Empty input field
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });
      
      expect(taskInput).toHaveValue('');

      // When: User clicks submit with empty input
      await userEvent.click(submitButton);

      // Then: No task is created
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

      // And validation error is shown
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });

      // And input has error styling
      expect(taskInput).toHaveClass('border-red-500', 'focus:border-red-500');
      expect(taskInput).toHaveAttribute('aria-invalid', 'true');
      expect(taskInput).toHaveAttribute('aria-describedby', 'task-input-error');

      // Verify no task in localStorage
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(0);
    });

    it('should prevent empty task creation via Enter key', async () => {
      // Given: Empty input field
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });

      // When: User presses Enter with empty input
      await userEvent.type(taskInput, '{enter}');

      // Then: No task is created
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
      
      // And validation error is shown
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });
    });

    it('should prevent whitespace-only task creation', async () => {
      // Given: Input with only whitespace
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.type(taskInput, '   \t\n  ');

      // When: User submits whitespace-only input
      await userEvent.click(submitButton);

      // Then: No task is created
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
      
      // And validation error is shown
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });

      // Verify no task in localStorage
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks).toHaveLength(0);
    });

    it('should clear validation error when valid input is entered', async () => {
      // Given: Validation error is displayed
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });

      // When: User enters valid text
      await userEvent.type(taskInput, 'Valid task');

      // Then: Validation error is cleared
      await waitFor(() => {
        expect(screen.queryByText(/task cannot be empty/i)).not.toBeInTheDocument();
      });

      expect(taskInput).not.toHaveClass('border-red-500');
      expect(taskInput).toHaveAttribute('aria-invalid', 'false');

      // And task can be created successfully
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Valid task')).toBeInTheDocument();
      });
    });

    it('should disable submit button when input is empty', async () => {
      // Given: Empty input
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // Then: Submit button is disabled
      expect(submitButton).toBeDisabled();
      expect(submitButton).toHaveAttribute('aria-disabled', 'true');

      // When: User types text
      await userEvent.type(taskInput, 'New task');

      // Then: Submit button becomes enabled
      expect(submitButton).toBeEnabled();
      expect(submitButton).toHaveAttribute('aria-disabled', 'false');

      // When: User clears input
      await userEvent.clear(taskInput);

      // Then: Submit button is disabled again
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Large Task Text Validation', () => {
    beforeEach(() => {
      render(<TodoApp />);
    });

    it('should handle task text at maximum length (500 characters)', async () => {
      // Given: Text exactly at maximum length
      const maxLengthText = 'a'.repeat(500);
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User enters maximum length text
      await userEvent.type(taskInput, maxLengthText);
      await userEvent.click(submitButton);

      // Then: Task is created successfully
      await waitFor(() => {
        expect(screen.getByRole('listitem')).toBeInTheDocument();
      });

      const taskText = screen.getByText(maxLengthText);
      expect(taskText).toBeInTheDocument();

      // Verify task is stored correctly
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].text).toBe(maxLengthText);
      expect(storedTasks[0].text.length).toBe(500);
    });

    it('should truncate task text exceeding maximum length', async () => {
      // Given: Text exceeding maximum length
      const longText = 'a'.repeat(600);
      const expectedText = 'a'.repeat(500);
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User enters text exceeding maximum length
      await userEvent.type(taskInput, longText);

      // Then: Input is truncated to maximum length
      expect(taskInput).toHaveValue(expectedText);

      // And character count warning is shown
      expect(screen.getByText(/500\/500 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/maximum length reached/i)).toBeInTheDocument();

      // When: Task is submitted
      await userEvent.click(submitButton);

      // Then: Task is created with truncated text
      await waitFor(() => {
        expect(screen.getByText(expectedText)).toBeInTheDocument();
      });

      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].text).toBe(expectedText);
      expect(storedTasks[0].text.length).toBe(500);
    });

    it('should show character count as user types', async () => {
      // Given: Empty input
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });

      // When: User starts typing
      await userEvent.type(taskInput, 'Hello');

      // Then: Character count is displayed
      expect(screen.getByText(/5\/500 characters/i)).toBeInTheDocument();

      // When: User types more text
      await userEvent.type(taskInput, ' world!');

      // Then: Character count is updated
      expect(screen.getByText(/12\/500 characters/i)).toBeInTheDocument();

      // When: User approaches limit
      const nearLimitText = 'a'.repeat(485);
      await userEvent.clear(taskInput);
      await userEvent.type(taskInput, nearLimitText);

      // Then: Warning styling appears
      expect(screen.getByText(/485\/500 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/485\/500 characters/i)).toHaveClass('text-yellow-600');
    });

    it('should prevent input beyond character limit', async () => {
      // Given: Input at maximum length
      const maxLengthText = 'a'.repeat(500);
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });

      await userEvent.type(taskInput, maxLengthText);
      expect(taskInput).toHaveValue(maxLengthText);

      // When: User tries to type more characters
      await userEvent.type(taskInput, 'extra');

      // Then: Additional characters are not added
      expect(taskInput).toHaveValue(maxLengthText);
      expect(taskInput.value.length).toBe(500);

      // And limit warning is shown
      expect(screen.getByText(/maximum length reached/i)).toBeInTheDocument();
      expect(screen.getByText(/500\/500 characters/i)).toHaveClass('text-red-600');
    });
  });

  describe('Special Character Validation', () => {
    beforeEach(() => {
      render(<TodoApp />);
    });

    it('should handle tasks with special characters', async () => {
      // Given: Text with various special characters
      const specialCharText = 'Task with émojis 🎯, symbols @#$%, and unicode ñäöü';
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User enters special characters
      await userEvent.type(taskInput, specialCharText);
      await userEvent.click(submitButton);

      // Then: Task is created with special characters preserved
      await waitFor(() => {
        expect(screen.getByText(specialCharText)).toBeInTheDocument();
      });

      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].text).toBe(specialCharText);
    });

    it('should sanitize potentially dangerous HTML/script content', async () => {
      // Given: Text with HTML/script content
      const dangerousText = '<script>alert("xss")</script><img src="x" onerror="alert(1)">';
      const sanitizedText = '&lt;script&gt;alert("xss")&lt;/script&gt;&lt;img src="x" onerror="alert(1)"&gt;';
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User enters potentially dangerous text
      await userEvent.type(taskInput, dangerousText);
      await userEvent.click(submitButton);

      // Then: Task is created with sanitized content
      await waitFor(() => {
        const taskElement = screen.getByRole('listitem');
        expect(taskElement).toBeInTheDocument();
      });

      // Verify HTML is escaped in display
      const taskElement = screen.getByRole('listitem');
      expect(taskElement.textContent).toContain('<script>');
      expect(taskElement.innerHTML).not.toContain('<script>alert("xss")</script>');

      // Verify stored data is sanitized
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].text).toBe(dangerousText); // Raw storage for editing
    });

    it('should handle very long words without breaking layout', async () => {
      // Given: Text with very long word
      const longWordText = 'Normal text ' + 'a'.repeat(200) + ' more normal text';
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User enters text with long word
      await userEvent.type(taskInput, longWordText);
      await userEvent.click(submitButton);

      // Then: Task is created and layout is not broken
      await waitFor(() => {
        expect(screen.getByRole('listitem')).toBeInTheDocument();
      });

      const taskElement = screen.getByRole('listitem');
      expect(taskElement).toHaveClass('break-words'); // CSS word breaking
      
      // Verify task content
      const storedTasks = JSON.parse(localStorage.getItem('todo-tasks') || '[]');
      expect(storedTasks[0].text).toBe(longWordText);
    });
  });

  describe('Form Validation Accessibility', () => {
    beforeEach(() => {
      render(<TodoApp />);
    });

    it('should announce validation errors to screen readers', async () => {
      // Given: Screen reader user attempts to submit empty task
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // When: User submits empty form
      await userEvent.click(submitButton);

      // Then: Error is announced via ARIA live region
      await waitFor(() => {
        const errorMessage = screen.getByText(/task cannot be empty/i);
        expect(errorMessage).toBeInTheDocument();
        expect(errorMessage.closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
      });

      // And input has proper ARIA attributes
      expect(taskInput).toHaveAttribute('aria-invalid', 'true');
      expect(taskInput).toHaveAttribute('aria-describedby', 'task-input-error');
      
      const errorElement = document.getElementById('task-input-error');
      expect(errorElement).toHaveTextContent(/task cannot be empty/i);
    });

    it('should provide clear focus management during validation', async () => {
      // Given: User submits invalid form
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      await userEvent.click(submitButton);

      // Then: Focus returns to input with error
      await waitFor(() => {
        expect(taskInput).toHaveFocus();
        expect(taskInput).toHaveAttribute('aria-invalid', 'true');
      });

      // When: User corrects the error
      await userEvent.type(taskInput, 'Valid task');

      // Then: Error state is cleared
      expect(taskInput).toHaveAttribute('aria-invalid', 'false');
      expect(taskInput).not.toHaveClass('border-red-500');
    });

    it('should provide helpful validation messages', async () => {
      const taskInput = screen.getByRole('textbox', { name: /add new task/i });
      const submitButton = screen.getByRole('button', { name: /add task/i });

      // Test empty input
      await userEvent.click(submitButton);
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });

      // Test whitespace input
      await userEvent.type(taskInput, '   ');
      await userEvent.click(submitButton);
      await waitFor(() => {
        expect(screen.getByText(/task cannot be empty/i)).toBeInTheDocument();
      });

      // Test character limit
      await userEvent.clear(taskInput);
      await userEvent.type(taskInput, 'a'.repeat(500));
      expect(screen.getByText(/500\/500 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/maximum length reached/i)).toBeInTheDocument();
    });
  });
});