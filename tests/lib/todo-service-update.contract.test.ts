/**
 * Contract Tests for TaskService.updateTask() operation
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 */

import type { 
  TaskServiceContract, 
  Task, 
  UpdateTaskRequest 
} from '../../specs/001-todo/contracts/todo-service'
import { TaskNotFoundError, InvalidTaskTextError } from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService.updateTask() Contract Tests', () => {
  let taskService: TaskServiceContract
  const mockDate = new Date('2023-01-15T10:00:00.000Z')
  const updateDate = new Date('2023-01-15T11:00:00.000Z')
  
  const existingTask = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    text: 'Original task text',
    completed: false,
    createdAt: mockDate.toISOString(),
    updatedAt: mockDate.toISOString()
  }
  
  beforeEach(() => {
    // Clear localStorage and setup existing task
    localStorage.clear()
    taskService = new TaskService()
    
    // Setup existing task in storage
    localStorage.setItem('todos', JSON.stringify([existingTask]))
    
    // Mock Date.now() for consistent testing
    jest.useFakeTimers()
    jest.setSystemTime(updateDate)
  })

  afterEach(() => {
    localStorage.clear()
    jest.useRealTimers()
  })

  describe('GIVEN existing task and valid updates', () => {
    it('WHEN updateTask called with text update THEN should update text and updatedAt only', async () => {
      // Given: Update request for text only
      const updateRequest: UpdateTaskRequest = {
        text: 'Updated task text'
      }
      
      // When: Updating task
      const updatedTask = await taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Should update text and updatedAt, preserve other fields
      expect(updatedTask).toMatchObject({
        id: existingTask.id,
        text: 'Updated task text',
        completed: false, // unchanged
        createdAt: mockDate, // unchanged
        updatedAt: updateDate // updated
      })
      
      // Verify types match Task interface
      expect(typeof updatedTask.id).toBe('string')
      expect(typeof updatedTask.text).toBe('string')
      expect(typeof updatedTask.completed).toBe('boolean')
      expect(updatedTask.createdAt).toBeInstanceOf(Date)
      expect(updatedTask.updatedAt).toBeInstanceOf(Date)
    })

    it('WHEN updateTask called with completed update THEN should update completed and updatedAt only', async () => {
      // Given: Update request for completion status only
      const updateRequest: UpdateTaskRequest = {
        completed: true
      }
      
      // When: Updating task
      const updatedTask = await taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Should update completed and updatedAt, preserve other fields
      expect(updatedTask).toMatchObject({
        id: existingTask.id,
        text: 'Original task text', // unchanged
        completed: true,
        createdAt: mockDate, // unchanged
        updatedAt: updateDate // updated
      })
    })

    it('WHEN updateTask called with both text and completed THEN should update both fields and updatedAt', async () => {
      // Given: Update request for both fields
      const updateRequest: UpdateTaskRequest = {
        text: 'New text and status',
        completed: true
      }
      
      // When: Updating task
      const updatedTask = await taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Should update both fields and updatedAt
      expect(updatedTask).toMatchObject({
        id: existingTask.id,
        text: 'New text and status',
        completed: true,
        createdAt: mockDate, // unchanged
        updatedAt: updateDate // updated
      })
    })

    it('WHEN updateTask called THEN should persist changes to localStorage', async () => {
      // Given: Update request
      const updateRequest: UpdateTaskRequest = {
        text: 'Persisted update',
        completed: true
      }
      
      // When: Updating task
      await taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Changes should be persisted to localStorage
      const storedData = localStorage.getItem('todos')
      expect(storedData).not.toBeNull()
      
      const storedTasks = JSON.parse(storedData!)
      expect(storedTasks).toHaveLength(1)
      expect(storedTasks[0]).toMatchObject({
        id: existingTask.id,
        text: 'Persisted update',
        completed: true
      })
    })

    it('WHEN updateTask called with empty update request THEN should only update updatedAt', async () => {
      // Given: Empty update request (no changes)
      const updateRequest: UpdateTaskRequest = {}
      
      // When: Updating task
      const updatedTask = await taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Should only update updatedAt timestamp
      expect(updatedTask).toMatchObject({
        id: existingTask.id,
        text: 'Original task text', // unchanged
        completed: false, // unchanged
        createdAt: mockDate, // unchanged
        updatedAt: updateDate // updated
      })
    })
  })

  describe('GIVEN multiple existing tasks', () => {
    beforeEach(() => {
      // Setup multiple tasks
      const multipleTasks = [
        existingTask,
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          text: 'Second task',
          completed: true,
          createdAt: mockDate.toISOString(),
          updatedAt: mockDate.toISOString()
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          text: 'Third task',
          completed: false,
          createdAt: mockDate.toISOString(),
          updatedAt: mockDate.toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(multipleTasks))
    })

    it('WHEN updateTask called THEN should update only the target task', async () => {
      // Given: Update request for middle task
      const targetId = '550e8400-e29b-41d4-a716-446655440002'
      const updateRequest: UpdateTaskRequest = {
        text: 'Updated second task'
      }
      
      // When: Updating specific task
      const updatedTask = await taskService.updateTask(targetId, updateRequest)
      
      // Then: Should update only target task
      expect(updatedTask.id).toBe(targetId)
      expect(updatedTask.text).toBe('Updated second task')
      
      // Verify other tasks remain unchanged in storage
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      
      const firstTask = storedTasks.find((t: any) => t.id === existingTask.id)
      const thirdTask = storedTasks.find((t: any) => t.id === '550e8400-e29b-41d4-a716-446655440003')
      
      expect(firstTask.text).toBe('Original task text') // unchanged
      expect(thirdTask.text).toBe('Third task') // unchanged
    })
  })

  describe('GIVEN task text validation', () => {
    it('WHEN updateTask called with valid text length (1-500 chars) THEN should succeed', async () => {
      // Given: Valid text lengths
      const minText = 'a'
      const maxText = 'b'.repeat(500)
      
      // When & Then: Should succeed with minimum length
      const minUpdate: UpdateTaskRequest = { text: minText }
      const updatedMin = await taskService.updateTask(existingTask.id, minUpdate)
      expect(updatedMin.text).toBe(minText)
      
      // When & Then: Should succeed with maximum length
      const maxUpdate: UpdateTaskRequest = { text: maxText }
      const updatedMax = await taskService.updateTask(existingTask.id, maxUpdate)
      expect(updatedMax.text).toBe(maxText)
    })

    it('WHEN updateTask called with empty text THEN should throw InvalidTaskTextError', async () => {
      // Given: Empty text update
      const updateRequest: UpdateTaskRequest = {
        text: ''
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow(InvalidTaskTextError)
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow('Invalid task text: "". Text must be non-empty and under 500 characters.')
    })

    it('WHEN updateTask called with whitespace-only text THEN should throw InvalidTaskTextError', async () => {
      // Given: Whitespace-only text
      const updateRequest: UpdateTaskRequest = {
        text: '   \t\n  '
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow(InvalidTaskTextError)
    })

    it('WHEN updateTask called with text over 500 characters THEN should throw InvalidTaskTextError', async () => {
      // Given: Text exceeding limit
      const tooLongText = 'c'.repeat(501)
      const updateRequest: UpdateTaskRequest = {
        text: tooLongText
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow(InvalidTaskTextError)
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow(`Invalid task text: "${tooLongText}". Text must be non-empty and under 500 characters.`)
    })
  })

  describe('GIVEN non-existent task', () => {
    it('WHEN updateTask called with invalid task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Non-existent task ID
      const nonExistentId = '550e8400-e29b-41d4-a716-999999999999'
      const updateRequest: UpdateTaskRequest = {
        text: 'This should fail'
      }
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.updateTask(nonExistentId, updateRequest)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.updateTask(nonExistentId, updateRequest)).rejects.toThrow(`Task with id ${nonExistentId} not found`)
    })

    it('WHEN updateTask called with malformed task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Malformed task ID
      const malformedId = 'not-a-uuid'
      const updateRequest: UpdateTaskRequest = {
        text: 'This should also fail'
      }
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.updateTask(malformedId, updateRequest)).rejects.toThrow(TaskNotFoundError)
    })
  })

  describe('GIVEN storage issues', () => {
    it('WHEN localStorage fails to save THEN should handle gracefully', async () => {
      // Given: localStorage that fails on setItem
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn(() => {
        throw new Error('Storage save failed')
      })
      
      const updateRequest: UpdateTaskRequest = {
        text: 'Update that will fail to save'
      }
      
      try {
        // When & Then: Should handle storage failure
        await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow()
      } finally {
        localStorage.setItem = originalSetItem
      }
    })

    it('WHEN localStorage is corrupted THEN should handle gracefully', async () => {
      // Given: Corrupted data in localStorage
      localStorage.setItem('todos', 'corrupted-json{')
      
      const updateRequest: UpdateTaskRequest = {
        text: 'Update with corrupted storage'
      }
      
      // When & Then: Should handle gracefully
      await expect(taskService.updateTask(existingTask.id, updateRequest)).rejects.toThrow(TaskNotFoundError)
    })
  })

  describe('Contract Compliance', () => {
    it('WHEN updateTask is called THEN should return Promise<Task>', async () => {
      // Given: Valid update request
      const updateRequest: UpdateTaskRequest = {
        text: 'Contract test'
      }
      
      // When: Calling updateTask
      const result = taskService.updateTask(existingTask.id, updateRequest)
      
      // Then: Should return a Promise
      expect(result).toBeInstanceOf(Promise)
      
      // And the resolved value should be a Task
      const task = await result
      expect(task).toMatchObject({
        id: expect.any(String),
        text: expect.any(String),
        completed: expect.any(Boolean),
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      })
    })

    it('WHEN updateTask accepts id and UpdateTaskRequest THEN should use correct parameter types', async () => {
      // Given: Correct parameter types
      const id: string = existingTask.id
      const request: UpdateTaskRequest = {
        text: 'Type compliance test',
        completed: true
      }
      
      // When: Calling with correct types
      const task = await taskService.updateTask(id, request)
      
      // Then: Should accept parameters and return Task
      expect(task.id).toBe(id)
      expect(task.text).toBe(request.text)
      expect(task.completed).toBe(request.completed)
    })

    it('WHEN UpdateTaskRequest has optional fields THEN should handle partial updates', async () => {
      // Given: UpdateTaskRequest with only text
      const textOnlyRequest: UpdateTaskRequest = {
        text: 'Only text update'
      }
      
      // When: Updating with partial request
      const task1 = await taskService.updateTask(existingTask.id, textOnlyRequest)
      
      // Then: Should update only specified fields
      expect(task1.text).toBe('Only text update')
      expect(task1.completed).toBe(false) // original value preserved
      
      // Given: UpdateTaskRequest with only completed
      const completedOnlyRequest: UpdateTaskRequest = {
        completed: true
      }
      
      // When: Updating with different partial request
      const task2 = await taskService.updateTask(existingTask.id, completedOnlyRequest)
      
      // Then: Should update only specified fields
      expect(task2.completed).toBe(true)
      expect(task2.text).toBe('Only text update') // previous value preserved
    })
  })
})