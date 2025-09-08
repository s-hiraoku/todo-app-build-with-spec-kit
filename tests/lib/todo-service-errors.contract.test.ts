/**
 * Contract Tests for TaskService Error Handling
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 * Tests comprehensive error scenarios across all TaskService operations
 */

import type { 
  TaskServiceContract 
} from '../../specs/001-todo/contracts/todo-service'
import { 
  TaskNotFoundError, 
  InvalidTaskTextError, 
  StorageUnavailableError, 
  QuotaExceededError 
} from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService Error Handling Contract Tests', () => {
  let taskService: TaskServiceContract
  
  beforeEach(() => {
    localStorage.clear()
    taskService = new TaskService()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('TaskNotFoundError Contract', () => {
    it('WHEN error is constructed THEN should have correct properties', () => {
      // Given: Task ID
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Creating TaskNotFoundError
      const error = new TaskNotFoundError(taskId)
      
      // Then: Should have correct error properties
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(TaskNotFoundError)
      expect(error.name).toBe('TaskNotFoundError')
      expect(error.message).toBe(`Task with id ${taskId} not found`)
      expect(typeof error.stack).toBe('string')
    })

    it('WHEN TaskNotFoundError thrown from updateTask THEN should be catchable as TaskNotFoundError', async () => {
      // Given: Non-existent task ID
      const taskId = '550e8400-e29b-41d4-a716-999999999999'
      
      // When & Then: Should throw and be catchable as specific error type
      try {
        await taskService.updateTask(taskId, { text: 'test' })
        fail('Should have thrown TaskNotFoundError')
      } catch (error) {
        expect(error).toBeInstanceOf(TaskNotFoundError)
        expect(error.name).toBe('TaskNotFoundError')
        expect(error.message).toBe(`Task with id ${taskId} not found`)
      }
    })

    it('WHEN TaskNotFoundError thrown from deleteTask THEN should be catchable as TaskNotFoundError', async () => {
      // Given: Non-existent task ID
      const taskId = '550e8400-e29b-41d4-a716-999999999999'
      
      // When & Then: Should throw and be catchable as specific error type
      try {
        await taskService.deleteTask(taskId)
        fail('Should have thrown TaskNotFoundError')
      } catch (error) {
        expect(error).toBeInstanceOf(TaskNotFoundError)
        expect(error.name).toBe('TaskNotFoundError')
        expect(error.message).toBe(`Task with id ${taskId} not found`)
      }
    })

    it('WHEN TaskNotFoundError thrown from toggleTask THEN should be catchable as TaskNotFoundError', async () => {
      // Given: Non-existent task ID
      const taskId = '550e8400-e29b-41d4-a716-999999999999'
      
      // When & Then: Should throw and be catchable as specific error type
      try {
        await taskService.toggleTask(taskId)
        fail('Should have thrown TaskNotFoundError')
      } catch (error) {
        expect(error).toBeInstanceOf(TaskNotFoundError)
        expect(error.name).toBe('TaskNotFoundError')
        expect(error.message).toBe(`Task with id ${taskId} not found`)
      }
    })
  })

  describe('InvalidTaskTextError Contract', () => {
    it('WHEN error is constructed with empty text THEN should have correct properties', () => {
      // Given: Empty text
      const invalidText = ''
      
      // When: Creating InvalidTaskTextError
      const error = new InvalidTaskTextError(invalidText)
      
      // Then: Should have correct error properties
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(InvalidTaskTextError)
      expect(error.name).toBe('InvalidTaskTextError')
      expect(error.message).toBe('Invalid task text: "". Text must be non-empty and under 500 characters.')
      expect(typeof error.stack).toBe('string')
    })

    it('WHEN error is constructed with too long text THEN should have correct properties', () => {
      // Given: Text exceeding limit
      const tooLongText = 'a'.repeat(501)
      
      // When: Creating InvalidTaskTextError
      const error = new InvalidTaskTextError(tooLongText)
      
      // Then: Should have correct error properties
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(InvalidTaskTextError)
      expect(error.name).toBe('InvalidTaskTextError')
      expect(error.message).toBe(`Invalid task text: "${tooLongText}". Text must be non-empty and under 500 characters.`)
    })

    it('WHEN InvalidTaskTextError thrown from createTask THEN should be catchable as InvalidTaskTextError', async () => {
      // Given: Invalid task text (empty)
      const invalidText = ''
      
      // When & Then: Should throw and be catchable as specific error type
      try {
        await taskService.createTask({ text: invalidText })
        fail('Should have thrown InvalidTaskTextError')
      } catch (error) {
        expect(error).toBeInstanceOf(InvalidTaskTextError)
        expect(error.name).toBe('InvalidTaskTextError')
        expect(error.message).toBe('Invalid task text: "". Text must be non-empty and under 500 characters.')
      }
    })

    it('WHEN InvalidTaskTextError thrown from updateTask THEN should be catchable as InvalidTaskTextError', async () => {
      // Given: Valid task and invalid update text
      const validTasks = [{
        id: '550e8400-e29b-41d4-a716-446655440001',
        text: 'Valid task',
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }]
      localStorage.setItem('todos', JSON.stringify(validTasks))
      
      const invalidText = 'a'.repeat(501) // Too long
      
      // When & Then: Should throw and be catchable as specific error type
      try {
        await taskService.updateTask('550e8400-e29b-41d4-a716-446655440001', { text: invalidText })
        fail('Should have thrown InvalidTaskTextError')
      } catch (error) {
        expect(error).toBeInstanceOf(InvalidTaskTextError)
        expect(error.name).toBe('InvalidTaskTextError')
        expect(error.message).toBe(`Invalid task text: "${invalidText}". Text must be non-empty and under 500 characters.`)
      }
    })

    it('WHEN text validation is applied THEN should handle whitespace-only text as invalid', async () => {
      // Given: Whitespace-only text
      const whitespaceText = '   \t\n  '
      
      // When & Then: Should throw InvalidTaskTextError
      try {
        await taskService.createTask({ text: whitespaceText })
        fail('Should have thrown InvalidTaskTextError')
      } catch (error) {
        expect(error).toBeInstanceOf(InvalidTaskTextError)
        expect(error.name).toBe('InvalidTaskTextError')
      }
    })
  })

  describe('StorageUnavailableError Contract', () => {
    it('WHEN error is constructed THEN should have correct properties', () => {
      // When: Creating StorageUnavailableError
      const error = new StorageUnavailableError()
      
      // Then: Should have correct error properties
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(StorageUnavailableError)
      expect(error.name).toBe('StorageUnavailableError')
      expect(error.message).toBe('Local storage is not available')
      expect(typeof error.stack).toBe('string')
    })

    it('WHEN localStorage is completely unavailable THEN should throw StorageUnavailableError', async () => {
      // Given: localStorage that throws on any access
      const originalGetItem = localStorage.getItem
      const originalSetItem = localStorage.setItem
      
      localStorage.getItem = jest.fn(() => {
        throw new Error('Storage unavailable')
      })
      localStorage.setItem = jest.fn(() => {
        throw new Error('Storage unavailable')
      })
      
      try {
        // When & Then: Should throw StorageUnavailableError for read operations
        await expect(taskService.getTasks()).rejects.toThrow(StorageUnavailableError)
      } finally {
        localStorage.getItem = originalGetItem
        localStorage.setItem = originalSetItem
      }
    })

    it('WHEN isStorageAvailable called on unavailable storage THEN should return false', () => {
      // Given: localStorage that is unavailable
      const originalGetItem = localStorage.getItem
      localStorage.getItem = jest.fn(() => {
        throw new Error('Storage unavailable')
      })
      
      try {
        // When: Checking storage availability
        const isAvailable = taskService.isStorageAvailable()
        
        // Then: Should return false
        expect(isAvailable).toBe(false)
      } finally {
        localStorage.getItem = originalGetItem
      }
    })
  })

  describe('QuotaExceededError Contract', () => {
    it('WHEN error is constructed THEN should have correct properties', () => {
      // When: Creating QuotaExceededError
      const error = new QuotaExceededError()
      
      // Then: Should have correct error properties
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(QuotaExceededError)
      expect(error.name).toBe('QuotaExceededError')
      expect(error.message).toBe('Storage quota exceeded. Please delete some tasks.')
      expect(typeof error.stack).toBe('string')
    })

    it('WHEN localStorage throws QuotaExceededError on createTask THEN should be catchable as QuotaExceededError', async () => {
      // Given: localStorage that throws quota exceeded on setItem
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn(() => {
        const quotaError = new Error('QuotaExceededError')
        quotaError.name = 'QuotaExceededError'
        throw quotaError
      })
      
      try {
        // When & Then: Should throw and be catchable as QuotaExceededError
        await expect(taskService.createTask({ text: 'New task' })).rejects.toThrow(QuotaExceededError)
      } finally {
        localStorage.setItem = originalSetItem
      }
    })

    it('WHEN localStorage throws QUOTA_EXCEEDED_ERR on updateTask THEN should be catchable as QuotaExceededError', async () => {
      // Given: Valid task and localStorage that throws quota exceeded
      const validTasks = [{
        id: '550e8400-e29b-41d4-a716-446655440001',
        text: 'Valid task',
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }]
      localStorage.setItem('todos', JSON.stringify(validTasks))
      
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn(() => {
        const quotaError = new Error('QUOTA_EXCEEDED_ERR')
        quotaError.name = 'QUOTA_EXCEEDED_ERR'
        throw quotaError
      })
      
      try {
        // When & Then: Should throw and be catchable as QuotaExceededError
        await expect(taskService.updateTask('550e8400-e29b-41d4-a716-446655440001', { text: 'Updated' })).rejects.toThrow(QuotaExceededError)
      } finally {
        localStorage.setItem = originalSetItem
      }
    })
  })

  describe('Error Handling Across Operations', () => {
    it('WHEN storage contains corrupted data THEN operations should handle gracefully', async () => {
      // Given: Corrupted data in localStorage
      localStorage.setItem('todos', 'corrupted-json{')
      
      // When & Then: Different operations should handle corruption appropriately
      await expect(taskService.getTasks()).resolves.toEqual([]) // Should return empty array
      await expect(taskService.updateTask('any-id', { text: 'test' })).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask('any-id')).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask('any-id')).rejects.toThrow(TaskNotFoundError)
    })

    it('WHEN storage contains non-array data THEN operations should handle gracefully', async () => {
      // Given: Non-array data in storage
      localStorage.setItem('todos', JSON.stringify({ not: 'an array' }))
      
      // When & Then: Operations should handle non-array data appropriately
      await expect(taskService.getTasks()).resolves.toEqual([]) // Should return empty array
      await expect(taskService.updateTask('any-id', { text: 'test' })).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask('any-id')).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask('any-id')).rejects.toThrow(TaskNotFoundError)
    })

    it('WHEN multiple errors could occur THEN should throw most specific error', async () => {
      // Given: Invalid task text AND non-existent task scenario
      localStorage.setItem('todos', JSON.stringify([]))
      
      // When: Calling update with both invalid text and non-existent ID
      // Then: Should prioritize validation errors over not-found errors
      const invalidText = '' // Invalid text
      const nonExistentId = '550e8400-e29b-41d4-a716-999999999999'
      
      // Note: Implementation should validate text first, then check existence
      await expect(taskService.updateTask(nonExistentId, { text: invalidText })).rejects.toThrow(InvalidTaskTextError)
    })
  })

  describe('Error Recovery and State Management', () => {
    it('WHEN error occurs during operation THEN should not corrupt existing data', async () => {
      // Given: Valid tasks in storage
      const validTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Valid task 1',
          completed: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          text: 'Valid task 2',
          completed: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(validTasks))
      
      // When: Attempting invalid operations
      try {
        await taskService.createTask({ text: '' }) // Invalid text
      } catch (error) {
        // Ignore expected error
      }
      
      try {
        await taskService.updateTask('non-existent', { text: 'test' }) // Non-existent task
      } catch (error) {
        // Ignore expected error
      }
      
      // Then: Existing data should remain intact
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      expect(storedTasks).toHaveLength(2)
      expect(storedTasks[0].text).toBe('Valid task 1')
      expect(storedTasks[1].text).toBe('Valid task 2')
    })

    it('WHEN storage operations fail partially THEN should maintain consistency', async () => {
      // Given: Storage that fails after reading but before writing
      const validTasks = [{
        id: '550e8400-e29b-41d4-a716-446655440001',
        text: 'Valid task',
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }]
      localStorage.setItem('todos', JSON.stringify(validTasks))
      
      let setItemCallCount = 0
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn((key, value) => {
        setItemCallCount++
        if (setItemCallCount > 1) {
          throw new Error('Storage failure during operation')
        }
        return originalSetItem.call(localStorage, key, value)
      })
      
      try {
        // When: Attempting operation that fails during save
        await taskService.createTask({ text: 'New task' })
        fail('Should have thrown error')
      } catch (error) {
        // Then: Original data should remain unchanged
        localStorage.setItem = originalSetItem
        const storedData = localStorage.getItem('todos')
        const storedTasks = JSON.parse(storedData!)
        expect(storedTasks).toHaveLength(1)
        expect(storedTasks[0].text).toBe('Valid task')
      }
    })
  })

  describe('Contract Error Interface Compliance', () => {
    it('WHEN error classes are used THEN should match exported interface', () => {
      // Test that all error classes match the expected interface structure
      const taskNotFound = new TaskNotFoundError('test-id')
      const invalidText = new InvalidTaskTextError('bad-text')
      const storageUnavailable = new StorageUnavailableError()
      const quotaExceeded = new QuotaExceededError()
      
      // All should be Error instances
      expect(taskNotFound).toBeInstanceOf(Error)
      expect(invalidText).toBeInstanceOf(Error)
      expect(storageUnavailable).toBeInstanceOf(Error)
      expect(quotaExceeded).toBeInstanceOf(Error)
      
      // All should have correct name properties
      expect(taskNotFound.name).toBe('TaskNotFoundError')
      expect(invalidText.name).toBe('InvalidTaskTextError')
      expect(storageUnavailable.name).toBe('StorageUnavailableError')
      expect(quotaExceeded.name).toBe('QuotaExceededError')
      
      // All should have message properties
      expect(typeof taskNotFound.message).toBe('string')
      expect(typeof invalidText.message).toBe('string')
      expect(typeof storageUnavailable.message).toBe('string')
      expect(typeof quotaExceeded.message).toBe('string')
    })

    it('WHEN TaskService methods throw errors THEN should maintain Promise rejection contract', async () => {
      // All async methods should reject with proper error instances
      
      // createTask with invalid text
      const createPromise = taskService.createTask({ text: '' })
      expect(createPromise).toBeInstanceOf(Promise)
      await expect(createPromise).rejects.toBeInstanceOf(InvalidTaskTextError)
      
      // updateTask with non-existent task
      const updatePromise = taskService.updateTask('non-existent', { text: 'test' })
      expect(updatePromise).toBeInstanceOf(Promise)
      await expect(updatePromise).rejects.toBeInstanceOf(TaskNotFoundError)
      
      // deleteTask with non-existent task
      const deletePromise = taskService.deleteTask('non-existent')
      expect(deletePromise).toBeInstanceOf(Promise)
      await expect(deletePromise).rejects.toBeInstanceOf(TaskNotFoundError)
      
      // toggleTask with non-existent task
      const togglePromise = taskService.toggleTask('non-existent')
      expect(togglePromise).toBeInstanceOf(Promise)
      await expect(togglePromise).rejects.toBeInstanceOf(TaskNotFoundError)
    })
  })
})