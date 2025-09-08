/**
 * Contract Tests for TaskService.deleteTask() operation
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 */

import type { 
  TaskServiceContract 
} from '../../specs/001-todo/contracts/todo-service'
import { TaskNotFoundError } from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService.deleteTask() Contract Tests', () => {
  let taskService: TaskServiceContract
  const mockDate = new Date('2023-01-15T10:00:00.000Z')
  
  const existingTasks = [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      text: 'Task to delete',
      completed: false,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      text: 'Task to keep',
      completed: true,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      text: 'Another task to keep',
      completed: false,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    }
  ]
  
  beforeEach(() => {
    // Clear localStorage and setup test data
    localStorage.clear()
    taskService = new TaskService()
    localStorage.setItem('todos', JSON.stringify(existingTasks))
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('GIVEN existing tasks in storage', () => {
    it('WHEN deleteTask called with valid task ID THEN should remove task and return void', async () => {
      // Given: Task exists in storage
      const taskIdToDelete = '550e8400-e29b-41d4-a716-446655440001'
      
      // Verify task exists before deletion
      const beforeData = localStorage.getItem('todos')
      const beforeTasks = JSON.parse(beforeData!)
      expect(beforeTasks).toHaveLength(3)
      expect(beforeTasks.some((t: any) => t.id === taskIdToDelete)).toBe(true)
      
      // When: Deleting task
      const result = await taskService.deleteTask(taskIdToDelete)
      
      // Then: Should return void (undefined)
      expect(result).toBeUndefined()
      
      // And task should be removed from storage
      const afterData = localStorage.getItem('todos')
      const afterTasks = JSON.parse(afterData!)
      expect(afterTasks).toHaveLength(2)
      expect(afterTasks.some((t: any) => t.id === taskIdToDelete)).toBe(false)
      
      // Other tasks should remain
      expect(afterTasks.some((t: any) => t.id === '550e8400-e29b-41d4-a716-446655440002')).toBe(true)
      expect(afterTasks.some((t: any) => t.id === '550e8400-e29b-41d4-a716-446655440003')).toBe(true)
    })

    it('WHEN deleteTask called with first task ID THEN should remove first task only', async () => {
      // Given: Multiple tasks with first task targeted for deletion
      const firstTaskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Deleting first task
      await taskService.deleteTask(firstTaskId)
      
      // Then: Only first task should be removed
      const storedData = localStorage.getItem('todos')
      const remainingTasks = JSON.parse(storedData!)
      
      expect(remainingTasks).toHaveLength(2)
      expect(remainingTasks[0].id).toBe('550e8400-e29b-41d4-a716-446655440002')
      expect(remainingTasks[1].id).toBe('550e8400-e29b-41d4-a716-446655440003')
    })

    it('WHEN deleteTask called with middle task ID THEN should remove middle task only', async () => {
      // Given: Multiple tasks with middle task targeted for deletion
      const middleTaskId = '550e8400-e29b-41d4-a716-446655440002'
      
      // When: Deleting middle task
      await taskService.deleteTask(middleTaskId)
      
      // Then: Only middle task should be removed
      const storedData = localStorage.getItem('todos')
      const remainingTasks = JSON.parse(storedData!)
      
      expect(remainingTasks).toHaveLength(2)
      expect(remainingTasks[0].id).toBe('550e8400-e29b-41d4-a716-446655440001')
      expect(remainingTasks[1].id).toBe('550e8400-e29b-41d4-a716-446655440003')
    })

    it('WHEN deleteTask called with last task ID THEN should remove last task only', async () => {
      // Given: Multiple tasks with last task targeted for deletion
      const lastTaskId = '550e8400-e29b-41d4-a716-446655440003'
      
      // When: Deleting last task
      await taskService.deleteTask(lastTaskId)
      
      // Then: Only last task should be removed
      const storedData = localStorage.getItem('todos')
      const remainingTasks = JSON.parse(storedData!)
      
      expect(remainingTasks).toHaveLength(2)
      expect(remainingTasks[0].id).toBe('550e8400-e29b-41d4-a716-446655440001')
      expect(remainingTasks[1].id).toBe('550e8400-e29b-41d4-a716-446655440002')
    })
  })

  describe('GIVEN single task in storage', () => {
    beforeEach(() => {
      // Setup single task scenario
      const singleTask = [existingTasks[0]]
      localStorage.setItem('todos', JSON.stringify(singleTask))
    })

    it('WHEN deleteTask called on only task THEN should result in empty storage', async () => {
      // Given: Single task in storage
      const onlyTaskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Deleting the only task
      await taskService.deleteTask(onlyTaskId)
      
      // Then: Storage should contain empty array
      const storedData = localStorage.getItem('todos')
      const remainingTasks = JSON.parse(storedData!)
      expect(remainingTasks).toEqual([])
      expect(remainingTasks).toHaveLength(0)
    })
  })

  describe('GIVEN no tasks in storage', () => {
    beforeEach(() => {
      localStorage.setItem('todos', JSON.stringify([]))
    })

    it('WHEN deleteTask called on empty storage THEN should throw TaskNotFoundError', async () => {
      // Given: Empty task storage
      const nonExistentId = '550e8400-e29b-41d4-a716-446655440999'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.deleteTask(nonExistentId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask(nonExistentId)).rejects.toThrow(`Task with id ${nonExistentId} not found`)
    })
  })

  describe('GIVEN task does not exist', () => {
    it('WHEN deleteTask called with non-existent task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Tasks exist but target ID does not
      const nonExistentId = '550e8400-e29b-41d4-a716-999999999999'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.deleteTask(nonExistentId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask(nonExistentId)).rejects.toThrow(`Task with id ${nonExistentId} not found`)
      
      // And existing tasks should remain unchanged
      const storedData = localStorage.getItem('todos')
      const tasks = JSON.parse(storedData!)
      expect(tasks).toHaveLength(3) // no tasks should be deleted
    })

    it('WHEN deleteTask called with malformed task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Malformed task ID
      const malformedId = 'not-a-valid-uuid'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.deleteTask(malformedId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask(malformedId)).rejects.toThrow(`Task with id ${malformedId} not found`)
    })

    it('WHEN deleteTask called with empty string ID THEN should throw TaskNotFoundError', async () => {
      // Given: Empty string as ID
      const emptyId = ''
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.deleteTask(emptyId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask(emptyId)).rejects.toThrow(`Task with id ${emptyId} not found`)
    })
  })

  describe('GIVEN storage issues', () => {
    it('WHEN localStorage fails to save after deletion THEN should handle gracefully', async () => {
      // Given: localStorage that fails on setItem
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn(() => {
        throw new Error('Storage save failed')
      })
      
      const taskIdToDelete = '550e8400-e29b-41d4-a716-446655440001'
      
      try {
        // When & Then: Should handle storage failure appropriately
        await expect(taskService.deleteTask(taskIdToDelete)).rejects.toThrow()
      } finally {
        localStorage.setItem = originalSetItem
      }
    })

    it('WHEN localStorage contains corrupted data THEN should handle gracefully', async () => {
      // Given: Corrupted JSON data
      localStorage.setItem('todos', 'corrupted-json-data{')
      
      const taskIdToDelete = '550e8400-e29b-41d4-a716-446655440001'
      
      // When & Then: Should handle corrupted data gracefully
      await expect(taskService.deleteTask(taskIdToDelete)).rejects.toThrow(TaskNotFoundError)
    })

    it('WHEN localStorage contains non-array data THEN should handle gracefully', async () => {
      // Given: Non-array data in storage
      localStorage.setItem('todos', JSON.stringify({ not: 'an array' }))
      
      const taskIdToDelete = '550e8400-e29b-41d4-a716-446655440001'
      
      // When & Then: Should handle non-array data gracefully
      await expect(taskService.deleteTask(taskIdToDelete)).rejects.toThrow(TaskNotFoundError)
    })
  })

  describe('GIVEN multiple delete operations', () => {
    it('WHEN multiple deleteTask calls are made sequentially THEN should handle each correctly', async () => {
      // Given: Multiple tasks to delete sequentially
      const firstId = '550e8400-e29b-41d4-a716-446655440001'
      const secondId = '550e8400-e29b-41d4-a716-446655440002'
      
      // When: Deleting first task
      await taskService.deleteTask(firstId)
      
      // Then: First task should be deleted
      let storedData = localStorage.getItem('todos')
      let tasks = JSON.parse(storedData!)
      expect(tasks).toHaveLength(2)
      expect(tasks.some((t: any) => t.id === firstId)).toBe(false)
      
      // When: Deleting second task
      await taskService.deleteTask(secondId)
      
      // Then: Second task should also be deleted
      storedData = localStorage.getItem('todos')
      tasks = JSON.parse(storedData!)
      expect(tasks).toHaveLength(1)
      expect(tasks.some((t: any) => t.id === secondId)).toBe(false)
      expect(tasks[0].id).toBe('550e8400-e29b-41d4-a716-446655440003')
    })

    it('WHEN attempting to delete already deleted task THEN should throw TaskNotFoundError', async () => {
      // Given: Task that will be deleted first
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Deleting task first time
      await taskService.deleteTask(taskId)
      
      // Then: First deletion should succeed
      const storedData = localStorage.getItem('todos')
      const tasks = JSON.parse(storedData!)
      expect(tasks.some((t: any) => t.id === taskId)).toBe(false)
      
      // When & Then: Attempting to delete same task again should throw error
      await expect(taskService.deleteTask(taskId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.deleteTask(taskId)).rejects.toThrow(`Task with id ${taskId} not found`)
    })
  })

  describe('Contract Compliance', () => {
    it('WHEN deleteTask is called THEN should return Promise<void>', async () => {
      // Given: Valid task ID
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Calling deleteTask
      const result = taskService.deleteTask(taskId)
      
      // Then: Should return a Promise
      expect(result).toBeInstanceOf(Promise)
      
      // And the resolved value should be void (undefined)
      const resolvedValue = await result
      expect(resolvedValue).toBeUndefined()
    })

    it('WHEN deleteTask accepts string id THEN should use correct parameter type', async () => {
      // Given: String ID parameter
      const taskId: string = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Calling deleteTask with string parameter
      await taskService.deleteTask(taskId)
      
      // Then: Should accept string parameter and complete successfully
      const storedData = localStorage.getItem('todos')
      const tasks = JSON.parse(storedData!)
      expect(tasks.some((t: any) => t.id === taskId)).toBe(false)
    })

    it('WHEN deleteTask is called THEN should not return any task data', async () => {
      // Given: Valid task to delete
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Deleting task
      const result = await taskService.deleteTask(taskId)
      
      // Then: Should not return any task data (void return)
      expect(result).toBeUndefined()
      expect(typeof result).toBe('undefined')
    })

    it('WHEN deleteTask completes THEN should maintain storage consistency', async () => {
      // Given: Multiple tasks
      const taskToDelete = '550e8400-e29b-41d4-a716-446655440002'
      
      // When: Deleting middle task
      await taskService.deleteTask(taskToDelete)
      
      // Then: Remaining tasks should maintain valid structure
      const storedData = localStorage.getItem('todos')
      const remainingTasks = JSON.parse(storedData!)
      
      expect(Array.isArray(remainingTasks)).toBe(true)
      expect(remainingTasks).toHaveLength(2)
      
      // Each remaining task should maintain proper structure
      remainingTasks.forEach((task: any) => {
        expect(task).toHaveProperty('id')
        expect(task).toHaveProperty('text')
        expect(task).toHaveProperty('completed')
        expect(task).toHaveProperty('createdAt')
        expect(task).toHaveProperty('updatedAt')
      })
    })
  })
})