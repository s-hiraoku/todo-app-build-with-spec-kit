/**
 * Contract Tests for TaskService.createTask() operation
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 */

import type { 
  TaskServiceContract, 
  Task, 
  CreateTaskRequest 
} from '../../specs/001-todo/contracts/todo-service'
import { InvalidTaskTextError } from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService.createTask() Contract Tests', () => {
  let taskService: TaskServiceContract
  const mockDate = new Date('2023-01-15T10:00:00.000Z')
  
  beforeEach(() => {
    // Clear localStorage and reset mocks
    localStorage.clear()
    taskService = new TaskService()
    
    // Mock Date.now() for consistent testing
    jest.useFakeTimers()
    jest.setSystemTime(mockDate)
  })

  afterEach(() => {
    localStorage.clear()
    jest.useRealTimers()
  })

  describe('GIVEN valid task text', () => {
    it('WHEN createTask is called THEN should return new task with correct Task interface', async () => {
      // Given: Valid create request
      const request: CreateTaskRequest = {
        text: 'New task to create'
      }
      
      // When & Then: Should return task matching Task interface
      const task = await taskService.createTask(request)
      
      expect(task).toMatchObject({
        id: expect.any(String),
        text: 'New task to create',
        completed: false,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      })
      
      // Verify specific interface requirements
      expect(typeof task.id).toBe('string')
      expect(task.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i) // UUID v4 format
      expect(task.text).toBe('New task to create')
      expect(task.completed).toBe(false)
      expect(task.createdAt).toBeInstanceOf(Date)
      expect(task.updatedAt).toBeInstanceOf(Date)
    })

    it('WHEN createTask is called THEN should set createdAt and updatedAt to current timestamp', async () => {
      // Given: Valid create request
      const request: CreateTaskRequest = {
        text: 'Timestamp test task'
      }
      
      // When: Creating task
      const task = await taskService.createTask(request)
      
      // Then: Both timestamps should be current time
      expect(task.createdAt).toEqual(mockDate)
      expect(task.updatedAt).toEqual(mockDate)
      expect(task.createdAt.getTime()).toBe(task.updatedAt.getTime())
    })

    it('WHEN createTask is called THEN should persist task to localStorage', async () => {
      // Given: Valid create request and empty storage
      const request: CreateTaskRequest = {
        text: 'Task to persist'
      }
      expect(localStorage.getItem('todos')).toBeNull()
      
      // When: Creating task
      const task = await taskService.createTask(request)
      
      // Then: Task should be saved to localStorage
      const storedData = localStorage.getItem('todos')
      expect(storedData).not.toBeNull()
      
      const storedTasks = JSON.parse(storedData!)
      expect(storedTasks).toHaveLength(1)
      expect(storedTasks[0].id).toBe(task.id)
      expect(storedTasks[0].text).toBe('Task to persist')
    })

    it('WHEN createTask is called with existing tasks THEN should append to existing tasks', async () => {
      // Given: Existing tasks in localStorage
      const existingTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Existing task',
          completed: false,
          createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-01T00:00:00.000Z').toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(existingTasks))
      
      const request: CreateTaskRequest = {
        text: 'New additional task'
      }
      
      // When: Creating new task
      const newTask = await taskService.createTask(request)
      
      // Then: Should have both tasks in storage
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      expect(storedTasks).toHaveLength(2)
      expect(storedTasks.some((t: any) => t.id === '550e8400-e29b-41d4-a716-446655440001')).toBe(true)
      expect(storedTasks.some((t: any) => t.id === newTask.id)).toBe(true)
    })
  })

  describe('GIVEN task text edge cases', () => {
    it('WHEN createTask called with minimal valid text (1 char) THEN should succeed', async () => {
      // Given: Minimal valid text
      const request: CreateTaskRequest = {
        text: 'a'
      }
      
      // When & Then: Should create task successfully
      const task = await taskService.createTask(request)
      expect(task.text).toBe('a')
    })

    it('WHEN createTask called with maximum valid text (500 chars) THEN should succeed', async () => {
      // Given: Maximum length text (500 characters)
      const longText = 'a'.repeat(500)
      const request: CreateTaskRequest = {
        text: longText
      }
      
      // When & Then: Should create task successfully
      const task = await taskService.createTask(request)
      expect(task.text).toBe(longText)
      expect(task.text).toHaveLength(500)
    })

    it('WHEN createTask called with text containing special characters THEN should preserve them', async () => {
      // Given: Text with special characters
      const specialText = 'Task with special chars: !@#$%^&*()_+-={}[]|\\:";\'<>?,./'
      const request: CreateTaskRequest = {
        text: specialText
      }
      
      // When: Creating task
      const task = await taskService.createTask(request)
      
      // Then: Special characters should be preserved
      expect(task.text).toBe(specialText)
    })

    it('WHEN createTask called with text containing Unicode characters THEN should preserve them', async () => {
      // Given: Text with Unicode characters
      const unicodeText = 'Unicode task: 🎯 完成任务 🚀'
      const request: CreateTaskRequest = {
        text: unicodeText
      }
      
      // When: Creating task
      const task = await taskService.createTask(request)
      
      // Then: Unicode characters should be preserved
      expect(task.text).toBe(unicodeText)
    })
  })

  describe('GIVEN invalid task text', () => {
    it('WHEN createTask called with empty string THEN should throw InvalidTaskTextError', async () => {
      // Given: Empty text
      const request: CreateTaskRequest = {
        text: ''
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.createTask(request)).rejects.toThrow(InvalidTaskTextError)
      await expect(taskService.createTask(request)).rejects.toThrow('Invalid task text: "". Text must be non-empty and under 500 characters.')
    })

    it('WHEN createTask called with only whitespace THEN should throw InvalidTaskTextError', async () => {
      // Given: Whitespace-only text
      const request: CreateTaskRequest = {
        text: '   \t\n  '
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.createTask(request)).rejects.toThrow(InvalidTaskTextError)
    })

    it('WHEN createTask called with text over 500 characters THEN should throw InvalidTaskTextError', async () => {
      // Given: Text exceeding 500 characters
      const tooLongText = 'a'.repeat(501)
      const request: CreateTaskRequest = {
        text: tooLongText
      }
      
      // When & Then: Should throw InvalidTaskTextError
      await expect(taskService.createTask(request)).rejects.toThrow(InvalidTaskTextError)
      await expect(taskService.createTask(request)).rejects.toThrow(`Invalid task text: "${tooLongText}". Text must be non-empty and under 500 characters.`)
    })
  })

  describe('GIVEN storage issues', () => {
    it('WHEN localStorage throws QuotaExceededError THEN should propagate error', async () => {
      // Given: localStorage that throws quota exceeded
      const setItemSpy = jest.spyOn(localStorage, 'setItem')
      setItemSpy.mockImplementation(() => {
        const error = new Error('QuotaExceededError')
        error.name = 'QuotaExceededError'
        throw error
      })
      
      
      // Create TaskService AFTER mocking localStorage
      const mockedTaskService = new TaskService()
      
      const request: CreateTaskRequest = {
        text: 'Task that will exceed quota'
      }
      
      try {
        // When & Then: Should throw QuotaExceededError
        await expect(mockedTaskService.createTask(request)).rejects.toThrow('QuotaExceededError')
      } finally {
        setItemSpy.mockRestore()
      }
    })

    it('WHEN localStorage is unavailable THEN should handle gracefully', async () => {
      // Given: localStorage that throws general error
      const setItemSpy = jest.spyOn(localStorage, 'setItem')
      setItemSpy.mockImplementation(() => {
        throw new Error('Storage unavailable')
      })
      
      // Create TaskService AFTER mocking localStorage
      const mockedTaskService = new TaskService()
      
      const request: CreateTaskRequest = {
        text: 'Task when storage unavailable'
      }
      
      try {
        // When & Then: Should handle gracefully (specific behavior TBD by implementation)
        await expect(mockedTaskService.createTask(request)).rejects.toThrow()
      } finally {
        setItemSpy.mockRestore()
      }
    })
  })

  describe('Contract Compliance', () => {
    it('WHEN createTask is called THEN should return Promise<Task>', async () => {
      // Given: Valid request
      const request: CreateTaskRequest = {
        text: 'Contract compliance test'
      }
      
      // When: Calling createTask
      const result = taskService.createTask(request)
      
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

    it('WHEN createTask accepts CreateTaskRequest THEN should use only text property', async () => {
      // Given: CreateTaskRequest with only text property (as per interface)
      const request: CreateTaskRequest = {
        text: 'Valid request format'
      }
      
      // When: Creating task
      const task = await taskService.createTask(request)
      
      // Then: Should create task using only the text from request
      expect(task.text).toBe(request.text)
    })

    it('WHEN createTask creates task THEN should generate unique IDs for multiple calls', async () => {
      // Given: Multiple create requests
      const request1: CreateTaskRequest = { text: 'First task' }
      const request2: CreateTaskRequest = { text: 'Second task' }
      
      // When: Creating multiple tasks
      const task1 = await taskService.createTask(request1)
      const task2 = await taskService.createTask(request2)
      
      // Then: Should have unique IDs
      expect(task1.id).not.toBe(task2.id)
      expect(task1.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      expect(task2.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    })
  })
})