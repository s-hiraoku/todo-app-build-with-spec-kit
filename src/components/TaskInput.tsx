/**
 * TaskInput Component - Task creation form with validation and accessibility
 */

import React, { useState, useCallback, useId } from 'react';
import type { TaskInputProps } from '../../specs/001-todo/contracts/ui-components';

export const TaskInput = React.forwardRef<HTMLInputElement, TaskInputProps>(({
  onSubmit,
  disabled = false,
  placeholder = 'Add a new task...',
  maxLength = 500
}, ref) => {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCharCount, setShowCharCount] = useState(false);

  const inputId = useId();
  const errorId = useId();
  const descriptionId = useId();

  // Show character count when approaching limit (80% of maxLength)
  const shouldShowCharCount = text.length >= maxLength * 0.8 || showCharCount;

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setText(value);
    
    // Clear any previous error when user starts typing
    if (error) {
      setError(null);
    }
    
    // Show character count when approaching limit
    setShowCharCount(value.length >= maxLength * 0.8);
  }, [error, maxLength]);

  const handleInputFocus = useCallback(() => {
    if (text.length >= maxLength * 0.8) {
      setShowCharCount(true);
    }
  }, [text.length, maxLength]);

  const handleInputBlur = useCallback(() => {
    setShowCharCount(false);
  }, []);

  const validateInput = useCallback((inputText: string): string | null => {
    const trimmedText = inputText.trim();
    
    if (trimmedText.length === 0) {
      return 'Task text is required';
    }
    
    if (trimmedText.length > maxLength) {
      return `Task text must be ${maxLength} characters or less`;
    }
    
    return null;
  }, [maxLength]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (disabled || isSubmitting) return;
    
    const trimmedText = text.trim();
    const validationError = validateInput(text);
    
    if (validationError) {
      setError(validationError);
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      await onSubmit(trimmedText);
      
      // Clear input on successful submission
      setText('');
      setShowCharCount(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task');
      // Don't clear input on error so user can retry
    } finally {
      setIsSubmitting(false);
    }
  }, [disabled, isSubmitting, text, validateInput, onSubmit]);

  const isFormDisabled = disabled || isSubmitting;
  const submitButtonText = isSubmitting ? 'Adding...' : 'Add Task';
  
  return (
    <form 
      onSubmit={handleSubmit} 
      className="space-y-3"
      role="form"
      aria-label="Add new task form"
    >
      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Add new task
          </label>
          <input
            ref={ref}
            id={inputId}
            type="text"
            value={text}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            maxLength={maxLength}
            disabled={isFormDisabled}
            className={`
              w-full px-3 py-2 border rounded-lg 
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              disabled:bg-gray-100 disabled:cursor-not-allowed
              ${error ? 'border-red-500' : 'border-gray-300'}
            `}
            aria-label="Add new task"
            aria-describedby={`${descriptionId} ${error ? errorId : ''}`}
            aria-required="true"
            aria-invalid={error ? 'true' : 'false'}
          />
          
          {/* Character count display */}
          {shouldShowCharCount && (
            <div 
              className="text-xs text-gray-500 mt-1 text-right"
              aria-live="polite"
            >
              {text.length}/{maxLength}
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={isFormDisabled}
          className={`
            px-4 py-2 bg-blue-600 text-white rounded-lg font-medium
            hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400
            transition-colors duration-150
          `}
          aria-label={isSubmitting ? 'Adding task' : 'Add task'}
        >
          {submitButtonText}
        </button>
      </div>
      
      {/* Helper text */}
      <div id={descriptionId} className="text-xs text-gray-600">
        Press Enter to add task or click the Add button
      </div>
      
      {/* Error message */}
      {error && (
        <div 
          id={errorId}
          role="alert"
          aria-live="polite"
          className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2"
        >
          {error}
        </div>
      )}
    </form>
  );
});

TaskInput.displayName = 'TaskInput';