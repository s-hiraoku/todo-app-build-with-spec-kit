/**
 * TaskInput Component Contract Tests
 * 
 * Tests the TaskInput component contract based on ui-components.ts specification.
 * These tests MUST FAIL initially as required by TDD (RED phase).
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskInput } from '@/components/TaskInput';
import { TaskInputProps } from '@/specs/001-todo/contracts/ui-components';

describe('TaskInput Contract Tests', () => {
  let mockOnSubmit: jest.Mock;

  beforeEach(() => {
    mockOnSubmit = jest.fn();
  });

  describe('Basic Props Contract', () => {
    test('should accept required TaskInputProps', () => {
      const props: TaskInputProps = {
        onSubmit: mockOnSubmit,
      };

      render(<TaskInput {...props} />);
      
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
    });

    test('should accept optional disabled prop', () => {
      const props: TaskInputProps = {
        onSubmit: mockOnSubmit,
        disabled: true,
      };

      render(<TaskInput {...props} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      expect(input).toBeDisabled();
      expect(button).toBeDisabled();
    });

    test('should accept optional placeholder prop', () => {
      const props: TaskInputProps = {
        onSubmit: mockOnSubmit,
        placeholder: 'Enter your task here...',
      };

      render(<TaskInput {...props} />);
      
      expect(screen.getByPlaceholderText('Enter your task here...')).toBeInTheDocument();
    });

    test('should accept optional maxLength prop', () => {
      const props: TaskInputProps = {
        onSubmit: mockOnSubmit,
        maxLength: 100,
      };

      render(<TaskInput {...props} />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('maxlength', '100');
    });
  });

  describe('Input Rendering Contract', () => {
    test('should render text input with default placeholder', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('placeholder');
    });

    test('should render submit button', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const button = screen.getByRole('button', { name: /add/i });
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('type', 'submit');
    });

    test('should render as a form', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      expect(screen.getByRole('form')).toBeInTheDocument();
    });

    test('should apply custom placeholder when provided', () => {
      render(
        <TaskInput 
          onSubmit={mockOnSubmit} 
          placeholder="What needs to be done?" 
        />
      );
      
      expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument();
    });

    test('should apply maxLength constraint when provided', () => {
      render(
        <TaskInput 
          onSubmit={mockOnSubmit} 
          maxLength={50} 
        />
      );
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('maxlength', '50');
    });
  });

  describe('Form Submission Contract', () => {
    test('should call onSubmit when form is submitted with valid text', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.type(input, 'New task');
      await user.click(button);
      
      expect(mockOnSubmit).toHaveBeenCalledWith('New task');
      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });

    test('should call onSubmit when Enter key is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Task via Enter key');
      await user.keyboard('{Enter}');
      
      expect(mockOnSubmit).toHaveBeenCalledWith('Task via Enter key');
      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });

    test('should clear input after successful submission', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox') as HTMLInputElement;
      
      await user.type(input, 'Task to clear');
      await user.keyboard('{Enter}');
      
      expect(input.value).toBe('');
    });

    test('should trim whitespace before submission', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, '   Whitespace task   ');
      await user.keyboard('{Enter}');
      
      expect(mockOnSubmit).toHaveBeenCalledWith('Whitespace task');
    });

    test('should not submit empty or whitespace-only input', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      // Try empty input
      await user.click(button);
      expect(mockOnSubmit).not.toHaveBeenCalled();
      
      // Try whitespace-only input
      await user.type(input, '   ');
      await user.click(button);
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test('should prevent submission when disabled', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} disabled={true} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      expect(input).toBeDisabled();
      expect(button).toBeDisabled();
      
      // Should not be able to type or submit
      await user.type(input, 'Should not work');
      await user.click(button);
      
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('Input Validation Contract', () => {
    test('should enforce maxLength constraint during typing', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} maxLength={10} />);
      
      const input = screen.getByRole('textbox') as HTMLInputElement;
      
      await user.type(input, 'This text is longer than 10 characters');
      
      expect(input.value.length).toBeLessThanOrEqual(10);
    });

    test('should show character count when approaching limit', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} maxLength={20} />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Seventeen chars!');
      
      expect(screen.getByText(/16.*20/)).toBeInTheDocument();
    });

    test('should validate input length before submission', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} maxLength={5} />);
      
      const input = screen.getByRole('textbox');
      
      await user.type(input, 'Valid');
      await user.keyboard('{Enter}');
      
      expect(mockOnSubmit).toHaveBeenCalledWith('Valid');
      
      // Clear and try with text that would be too long
      await user.clear(input);
      await user.type(input, 'Toolong'); // Would be 7 chars but maxLength should prevent it
      
      expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(5);
    });

    test('should show validation error for invalid input', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      // Try submitting empty input
      await user.click(button);
      
      expect(screen.getByText(/required/i)).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('Accessibility Contract', () => {
    test('should have proper form labels', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox', { name: /add.*task/i });
      expect(input).toBeInTheDocument();
    });

    test('should have proper ARIA attributes', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      
      expect(input).toHaveAttribute('aria-describedby');
      expect(input).toHaveAttribute('aria-required', 'true');
    });

    test('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      // Tab navigation
      input.focus();
      await user.keyboard('{Tab}');
      
      expect(document.activeElement).toBe(button);
      
      // Shift+Tab back
      await user.keyboard('{Shift>}{Tab}{/Shift}');
      
      expect(document.activeElement).toBe(input);
    });

    test('should announce validation errors to screen readers', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.click(button);
      
      const errorMessage = screen.getByRole('alert');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage).toHaveAttribute('aria-live', 'polite');
    });

    test('should provide clear focus indicators', () => {
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      input.focus();
      expect(input).toHaveFocus();
      
      button.focus();
      expect(button).toHaveFocus();
    });
  });

  describe('Loading and Disabled States Contract', () => {
    test('should show loading state during submission', async () => {
      const user = userEvent.setup();
      const slowOnSubmit = jest.fn(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      render(<TaskInput onSubmit={slowOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.type(input, 'Loading test');
      
      // Start submission
      const submitPromise = user.click(button);
      
      // Should show loading state after state update
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /adding/i })).toBeInTheDocument();
      });
      expect(screen.getByRole('textbox')).toBeDisabled();
      
      await submitPromise;
    });

    test('should re-enable after submission completes', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.type(input, 'Test task');
      await user.click(button);
      
      // Should re-enable after submission
      expect(input).not.toBeDisabled();
      expect(button).not.toBeDisabled();
    });

    test('should handle submission errors gracefully', async () => {
      const user = userEvent.setup();
      const errorOnSubmit = jest.fn().mockRejectedValue(new Error('Submission failed'));
      
      render(<TaskInput onSubmit={errorOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.type(input, 'Error test');
      await user.click(button);
      
      // Should show error message
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/failed/i)).toBeInTheDocument();
      
      // Should re-enable input
      expect(input).not.toBeDisabled();
      expect(button).not.toBeDisabled();
      
      // Should not clear input on error
      expect((input as HTMLInputElement).value).toBe('Error test');
    });
  });

  describe('Edge Cases Contract', () => {
    test('should handle special characters in input', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const specialText = 'Task with <script>alert("xss")</script> & emojis 🎉';
      
      await user.type(input, specialText);
      await user.keyboard('{Enter}');
      
      expect(mockOnSubmit).toHaveBeenCalledWith(specialText);
    });

    test('should handle rapid form submissions', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /add/i });
      
      await user.type(input, 'Rapid test');
      
      // Rapid clicks should be debounced
      await user.click(button);
      await user.click(button);
      await user.click(button);
      
      // Should only submit once
      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });

    test('should handle copy/paste operations', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      
      // Simulate paste operation
      await user.click(input);
      await user.paste('Pasted task content');
      await user.keyboard('{Enter}');
      
      expect(mockOnSubmit).toHaveBeenCalledWith('Pasted task content');
    });

    test('should handle input focus and blur events', async () => {
      const user = userEvent.setup();
      
      render(<TaskInput onSubmit={mockOnSubmit} />);
      
      const input = screen.getByRole('textbox');
      
      await user.click(input);
      expect(input).toHaveFocus();
      
      await user.tab(); // Move focus away
      expect(input).not.toHaveFocus();
    });
  });
});