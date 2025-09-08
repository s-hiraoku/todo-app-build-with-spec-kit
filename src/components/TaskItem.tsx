/**
 * TaskItem Component - Individual task display with accessibility features
 */

import React, { useState, useCallback } from 'react';
import type { 
  TaskItemProps, 
  AccessibleTaskItemProps 
} from '../../specs/001-todo/contracts/ui-components';

export function TaskItem(props: AccessibleTaskItemProps) {
  const { 
    task, 
    onToggle, 
    onDelete, 
    onEdit,
    index,
    ariaLabel,
    ariaDescribedBy,
    role,
    tabIndex,
    onKeyDown
  } = props;

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [isDeleting, setIsDeleting] = useState(false);

  // Generate position text for screen readers
  const positionText = index !== undefined ? `item ${index + 1}` : '';
  const ariaDescription = index !== undefined 
    ? `${positionText} of task list` 
    : ariaDescribedBy;
  
  // Create a unique description ID for this task
  const taskDescriptionId = `task-desc-${task.id}`;
  const finalAriaDescription = index !== undefined ? taskDescriptionId : ariaDescribedBy;

  const handleToggle = useCallback(async (e: React.ChangeEvent<HTMLInputElement> | React.KeyboardEvent) => {
    try {
      onToggle(task.id);
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  }, [onToggle, task.id]);

  const handleDelete = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isDeleting) return; // Prevent multiple rapid clicks
    
    try {
      setIsDeleting(true);
      onDelete(task.id);
    } catch (error) {
      console.error('Error deleting task:', error);
    } finally {
      // Use a timeout to prevent rapid clicking
      setTimeout(() => setIsDeleting(false), 100);
    }
  }, [onDelete, task.id, isDeleting]);

  const handleDoubleClick = useCallback(() => {
    if (onEdit) {
      setIsEditing(true);
      setEditText(task.text);
    }
  }, [onEdit, task.text]);

  const handleEditSubmit = useCallback(async (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!onEdit || !editText.trim()) return;
    
    try {
      onEdit(task.id, editText.trim());
      setIsEditing(false);
    } catch (error) {
      console.error('Error editing task:', error);
      setIsEditing(false);
    }
  }, [onEdit, task.id, editText]);

  const handleEditCancel = useCallback(() => {
    setIsEditing(false);
    setEditText(task.text);
  }, [task.text]);

  const handleEditKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSubmit(e);
    } else if (e.key === 'Escape') {
      handleEditCancel();
    }
  }, [handleEditSubmit, handleEditCancel]);

  const handleCheckboxKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleToggle(e);
    }
    if (onKeyDown) {
      onKeyDown(e);
    }
  }, [handleToggle, onKeyDown]);

  const checkboxLabel = `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`;
  const deleteButtonLabel = `Delete "${task.text}"`;

  return (
    <div 
      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 group"
      role={role}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
    >
      {/* Checkbox for toggle */}
      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        onKeyDown={handleCheckboxKeyDown}
        aria-label={checkboxLabel}
        aria-describedby={finalAriaDescription}
        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
      />

      {/* Task text or edit input */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <form onSubmit={handleEditSubmit} className="flex-1">
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={handleEditKeyDown}
              onBlur={handleEditCancel}
              className="w-full p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
              maxLength={500}
              aria-label="Edit task text"
            />
          </form>
        ) : (
          <span
            className={`block text-sm cursor-pointer select-none ${
              task.completed 
                ? 'line-through text-gray-500' 
                : 'text-gray-900'
            } ${onEdit ? 'hover:text-blue-600' : ''}`}
            onDoubleClick={handleDoubleClick}
            aria-describedby={finalAriaDescription}
            title={task.text.length > 50 ? task.text : undefined}
          >
            {task.text || '\u00A0'} {/* Non-breaking space for empty text */}
          </span>
        )}
      </div>

      {/* Delete button */}
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        aria-label={deleteButtonLabel}
        className={`
          text-red-500 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 
          rounded p-1 opacity-70 hover:opacity-100 group-hover:opacity-100
          transition-opacity duration-150
          ${isDeleting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        type="button"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
        <span className="sr-only">Delete task</span>
      </button>
      
      {/* Hidden aria description for screen readers */}
      {index !== undefined && (
        <div id={taskDescriptionId} className="sr-only">
          {ariaDescription}
        </div>
      )}
    </div>
  );
}