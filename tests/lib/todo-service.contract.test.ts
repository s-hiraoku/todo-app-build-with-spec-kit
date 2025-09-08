/**
 * Contract Tests for TaskService.getTasks() operation
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 */

import type { 
  TaskServiceContract, 
  Task 
} from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService.getTasks() Contract Tests', () => {
  let taskService: TaskServiceContract
  
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    taskService = new TaskService()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('GIVEN no tasks exist in storage', () => {
    it('WHEN getTasks is called THEN should return empty array', async () => {
      // Given: Fresh storage with no tasks
      expect(localStorage.getItem('todos')).toBeNull()
      
      // When: Getting tasks
      // Then: Should return empty array
      await expect(taskService.getTasks()).resolves.toEqual([])
    })
  })

  describe('GIVEN tasks exist in storage', () => {
    it('WHEN getTasks is called THEN should return all tasks with correct Task interface', async () => {
      // Given: Tasks stored in localStorage
      const storedTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Test task 1',
          completed: false,
          createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-01T00:00:00.000Z').toISOString()
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          text: 'Test task 2',
          completed: true,
          createdAt: new Date('2023-01-02T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-02T00:00:00.000Z').toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(storedTasks))
      
      // When: Getting tasks
      const tasks = await taskService.getTasks()
      
      // Then: Should return all tasks matching Task interface
      expect(tasks).toHaveLength(2)
      
      // Verify first task matches Task interface
      expect(tasks[0]).toMatchObject({
        id: expect.any(String),
        text: expect.any(String),
        completed: expect.any(Boolean),
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      })
      
      expect(tasks[0].id).toBe('550e8400-e29b-41d4-a716-446655440001')
      expect(tasks[0].text).toBe('Test task 1')
      expect(tasks[0].completed).toBe(false)
      expect(tasks[0].createdAt).toBeInstanceOf(Date)
      expect(tasks[0].updatedAt).toBeInstanceOf(Date)
      
      // Verify second task
      expect(tasks[1].id).toBe('550e8400-e29b-41d4-a716-446655440002')
      expect(tasks[1].text).toBe('Test task 2')
      expect(tasks[1].completed).toBe(true)
    })

    it('WHEN getTasks is called THEN should return tasks sorted by createdAt ascending', async () => {
      // Given: Tasks stored in reverse chronological order
      const storedTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          text: 'Newer task',
          completed: false,
          createdAt: new Date('2023-01-02T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-02T00:00:00.000Z').toISOString()
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Older task',
          completed: true,
          createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-01T00:00:00.000Z').toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(storedTasks))
      
      // When: Getting tasks
      const tasks = await taskService.getTasks()
      
      // Then: Should return tasks sorted by createdAt (oldest first)
      expect(tasks[0].text).toBe('Older task')
      expect(tasks[1].text).toBe('Newer task')
      expect(tasks[0].createdAt.getTime()).toBeLessThan(tasks[1].createdAt.getTime())
    })
  })

  describe('GIVEN corrupted data in storage', () => {
    it('WHEN localStorage contains invalid JSON THEN should return empty array', async () => {
      // Given: Invalid JSON in localStorage
      localStorage.setItem('todos', 'invalid-json{')
      
      // When & Then: Should handle gracefully and return empty array
      await expect(taskService.getTasks()).resolves.toEqual([])
    })

    it('WHEN localStorage contains non-array data THEN should return empty array', async () => {
      // Given: Non-array data in localStorage
      localStorage.setItem('todos', JSON.stringify({ not: 'an array' }))
      
      // When & Then: Should handle gracefully and return empty array
      await expect(taskService.getTasks()).resolves.toEqual([])
    })

    it('WHEN localStorage contains array with invalid task objects THEN should filter out invalid tasks', async () => {
      // Given: Array with mix of valid and invalid task objects
      const mixedData = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Valid task',
          completed: false,
          createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-01T00:00:00.000Z').toISOString()
        },
        {
          id: 'missing-required-fields'
        },
        null,
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          text: 'Another valid task',
          completed: true,
          createdAt: new Date('2023-01-03T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-03T00:00:00.000Z').toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(mixedData))
      
      // When: Getting tasks
      const tasks = await taskService.getTasks()
      
      // Then: Should return only valid tasks
      expect(tasks).toHaveLength(2)
      expect(tasks[0].text).toBe('Valid task')
      expect(tasks[1].text).toBe('Another valid task')
    })
  })

  describe('GIVEN localStorage is unavailable', () => {
    it('WHEN localStorage throws error THEN should handle gracefully', async () => {
      // Given: localStorage that throws errors
      const originalGetItem = localStorage.getItem
      localStorage.getItem = jest.fn(() => {
        throw new Error('Storage unavailable')
      })
      
      try {
        // When & Then: Should handle gracefully and return empty array
        await expect(taskService.getTasks()).resolves.toEqual([])
      } finally {
        localStorage.getItem = originalGetItem
      }
    })
  })

  describe('Contract Compliance', () => {
    it('WHEN getTasks is called THEN should return Promise<Task[]>', async () => {
      // When: Calling getTasks
      const result = taskService.getTasks()
      
      // Then: Should return a Promise
      expect(result).toBeInstanceOf(Promise)
      
      // And the resolved value should be an array
      const tasks = await result
      expect(Array.isArray(tasks)).toBe(true)
    })

    it('WHEN getTasks resolves THEN each task should match Task interface exactly', async () => {
      // Given: Valid task data in storage
      const storedTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          text: 'Contract compliance test',
          completed: false,
          createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2023-01-01T00:00:00.000Z').toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(storedTasks))
      
      // When: Getting tasks
      const tasks = await taskService.getTasks()
      
      // Then: Each task must have exactly the Task interface properties
      const task = tasks[0]
      const taskKeys = Object.keys(task).sort()
      const expectedKeys = ['id', 'text', 'completed', 'createdAt', 'updatedAt'].sort()
      
      expect(taskKeys).toEqual(expectedKeys)
      expect(typeof task.id).toBe('string')
      expect(typeof task.text).toBe('string')
      expect(typeof task.completed).toBe('boolean')
      expect(task.createdAt).toBeInstanceOf(Date)
      expect(task.updatedAt).toBeInstanceOf(Date)
    })
  })
})