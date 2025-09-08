/**
 * Contract Tests for TaskService.toggleTask() operation
 * These tests MUST FAIL initially as no implementation exists yet (TDD RED phase)
 */

import type { 
  TaskServiceContract, 
  Task 
} from '../../specs/001-todo/contracts/todo-service'
import { TaskNotFoundError } from '../../specs/001-todo/contracts/todo-service'

// Import the actual implementation
import { TaskService } from '../../src/lib/todo-lib/service'

describe('TaskService.toggleTask() Contract Tests', () => {
  let taskService: TaskServiceContract
  const mockDate = new Date('2023-01-15T10:00:00.000Z')
  const toggleDate = new Date('2023-01-15T11:00:00.000Z')
  
  const incompleteTasks = [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      text: 'Incomplete task 1',
      completed: false,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      text: 'Incomplete task 2',
      completed: false,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    }
  ]
  
  const completeTasks = [
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      text: 'Complete task 1',
      completed: true,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      text: 'Complete task 2',
      completed: true,
      createdAt: mockDate.toISOString(),
      updatedAt: mockDate.toISOString()
    }
  ]
  
  beforeEach(() => {
    // Clear localStorage and setup test data
    localStorage.clear()
    taskService = new TaskService()
    
    // Setup mixed task states
    const allTasks = [...incompleteTasks, ...completeTasks]
    localStorage.setItem('todos', JSON.stringify(allTasks))
    
    // Mock Date.now() for consistent testing
    jest.useFakeTimers()
    jest.setSystemTime(toggleDate)
  })

  afterEach(() => {
    localStorage.clear()
    jest.useRealTimers()
  })

  describe('GIVEN incomplete task (completed: false)', () => {
    it('WHEN toggleTask called THEN should set completed to true and update updatedAt', async () => {
      // Given: Incomplete task
      const incompleteTaskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Toggling task
      const toggledTask = await taskService.toggleTask(incompleteTaskId)
      
      // Then: Should return task with completed: true and updated timestamp
      expect(toggledTask).toMatchObject({
        id: incompleteTaskId,
        text: 'Incomplete task 1', // unchanged
        completed: true, // toggled
        createdAt: mockDate, // unchanged
        updatedAt: toggleDate // updated
      })
      
      // Verify types match Task interface
      expect(typeof toggledTask.id).toBe('string')
      expect(typeof toggledTask.text).toBe('string')
      expect(typeof toggledTask.completed).toBe('boolean')
      expect(toggledTask.createdAt).toBeInstanceOf(Date)
      expect(toggledTask.updatedAt).toBeInstanceOf(Date)
    })

    it('WHEN toggleTask called THEN should persist completion state to localStorage', async () => {
      // Given: Incomplete task
      const incompleteTaskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Toggling task
      await taskService.toggleTask(incompleteTaskId)
      
      // Then: Changes should be persisted to storage
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      
      const toggledTask = storedTasks.find((t: any) => t.id === incompleteTaskId)
      expect(toggledTask).toBeDefined()
      expect(toggledTask.completed).toBe(true)
    })

    it('WHEN toggleTask called on multiple incomplete tasks THEN should only toggle target task', async () => {
      // Given: Multiple incomplete tasks
      const targetId = '550e8400-e29b-41d4-a716-446655440001'
      const otherId = '550e8400-e29b-41d4-a716-446655440002'
      
      // When: Toggling one task
      const toggledTask = await taskService.toggleTask(targetId)
      
      // Then: Only target task should be toggled
      expect(toggledTask.id).toBe(targetId)
      expect(toggledTask.completed).toBe(true)
      
      // Other incomplete task should remain unchanged
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      const otherTask = storedTasks.find((t: any) => t.id === otherId)
      expect(otherTask.completed).toBe(false)
    })
  })

  describe('GIVEN complete task (completed: true)', () => {
    it('WHEN toggleTask called THEN should set completed to false and update updatedAt', async () => {
      // Given: Complete task
      const completeTaskId = '550e8400-e29b-41d4-a716-446655440003'
      
      // When: Toggling task
      const toggledTask = await taskService.toggleTask(completeTaskId)
      
      // Then: Should return task with completed: false and updated timestamp
      expect(toggledTask).toMatchObject({
        id: completeTaskId,
        text: 'Complete task 1', // unchanged
        completed: false, // toggled
        createdAt: mockDate, // unchanged
        updatedAt: toggleDate // updated
      })
    })

    it('WHEN toggleTask called THEN should persist incomplete state to localStorage', async () => {
      // Given: Complete task
      const completeTaskId = '550e8400-e29b-41d4-a716-446655440003'
      
      // When: Toggling task
      await taskService.toggleTask(completeTaskId)
      
      // Then: Changes should be persisted to storage
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      
      const toggledTask = storedTasks.find((t: any) => t.id === completeTaskId)
      expect(toggledTask).toBeDefined()
      expect(toggledTask.completed).toBe(false)
    })

    it('WHEN toggleTask called on multiple complete tasks THEN should only toggle target task', async () => {
      // Given: Multiple complete tasks
      const targetId = '550e8400-e29b-41d4-a716-446655440003'
      const otherId = '550e8400-e29b-41d4-a716-446655440004'
      
      // When: Toggling one task
      const toggledTask = await taskService.toggleTask(targetId)
      
      // Then: Only target task should be toggled
      expect(toggledTask.id).toBe(targetId)
      expect(toggledTask.completed).toBe(false)
      
      // Other complete task should remain unchanged
      const storedData = localStorage.getItem('todos')
      const storedTasks = JSON.parse(storedData!)
      const otherTask = storedTasks.find((t: any) => t.id === otherId)
      expect(otherTask.completed).toBe(true)
    })
  })

  describe('GIVEN task toggling multiple times', () => {
    it('WHEN toggleTask called twice on same task THEN should return to original state', async () => {
      // Given: Incomplete task
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Toggling task twice
      const firstToggle = await taskService.toggleTask(taskId)
      const secondDate = new Date('2023-01-15T12:00:00.000Z')
      jest.setSystemTime(secondDate)
      
      const secondToggle = await taskService.toggleTask(taskId)
      
      // Then: Should return to original state but with updated timestamp
      expect(firstToggle.completed).toBe(true) // first toggle: false -> true
      expect(secondToggle.completed).toBe(false) // second toggle: true -> false
      
      expect(secondToggle.createdAt).toEqual(mockDate) // unchanged
      expect(secondToggle.updatedAt).toEqual(secondDate) // updated to second toggle time
    })

    it('WHEN toggleTask called multiple times THEN should update updatedAt each time', async () => {
      // Given: Task and different timestamps
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      const timestamps = [
        new Date('2023-01-15T11:00:00.000Z'),
        new Date('2023-01-15T12:00:00.000Z'),
        new Date('2023-01-15T13:00:00.000Z')
      ]
      
      let previousUpdatedAt = mockDate
      
      for (const timestamp of timestamps) {
        // When: Toggling at each timestamp
        jest.setSystemTime(timestamp)
        const toggledTask = await taskService.toggleTask(taskId)
        
        // Then: updatedAt should be newer than previous
        expect(toggledTask.updatedAt.getTime()).toBeGreaterThan(previousUpdatedAt.getTime())
        expect(toggledTask.updatedAt).toEqual(timestamp)
        
        previousUpdatedAt = toggledTask.updatedAt
      }
    })
  })

  describe('GIVEN non-existent task', () => {
    it('WHEN toggleTask called with invalid task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Non-existent task ID
      const nonExistentId = '550e8400-e29b-41d4-a716-999999999999'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.toggleTask(nonExistentId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask(nonExistentId)).rejects.toThrow(`Task with id ${nonExistentId} not found`)
    })

    it('WHEN toggleTask called with malformed task ID THEN should throw TaskNotFoundError', async () => {
      // Given: Malformed task ID
      const malformedId = 'not-a-valid-uuid'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.toggleTask(malformedId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask(malformedId)).rejects.toThrow(`Task with id ${malformedId} not found`)
    })

    it('WHEN toggleTask called with empty string ID THEN should throw TaskNotFoundError', async () => {
      // Given: Empty string ID
      const emptyId = ''
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.toggleTask(emptyId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask(emptyId)).rejects.toThrow(`Task with id ${emptyId} not found`)
    })
  })

  describe('GIVEN empty storage', () => {
    beforeEach(() => {
      localStorage.setItem('todos', JSON.stringify([]))
    })

    it('WHEN toggleTask called on empty storage THEN should throw TaskNotFoundError', async () => {
      // Given: Empty task storage
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When & Then: Should throw TaskNotFoundError
      await expect(taskService.toggleTask(taskId)).rejects.toThrow(TaskNotFoundError)
      await expect(taskService.toggleTask(taskId)).rejects.toThrow(`Task with id ${taskId} not found`)
    })
  })

  describe('GIVEN storage issues', () => {
    it('WHEN localStorage fails to save toggle THEN should handle gracefully', async () => {
      // Given: localStorage that fails on setItem
      const originalSetItem = localStorage.setItem
      localStorage.setItem = jest.fn(() => {
        throw new Error('Storage save failed')
      })
      
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      try {
        // When & Then: Should handle storage failure
        await expect(taskService.toggleTask(taskId)).rejects.toThrow()
      } finally {
        localStorage.setItem = originalSetItem
      }
    })

    it('WHEN localStorage contains corrupted data THEN should handle gracefully', async () => {
      // Given: Corrupted JSON data
      localStorage.setItem('todos', 'corrupted-json-data{')
      
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When & Then: Should handle corrupted data gracefully
      await expect(taskService.toggleTask(taskId)).rejects.toThrow(TaskNotFoundError)
    })

    it('WHEN localStorage contains non-array data THEN should handle gracefully', async () => {
      // Given: Non-array data in storage
      localStorage.setItem('todos', JSON.stringify({ not: 'an array' }))
      
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When & Then: Should handle non-array data gracefully
      await expect(taskService.toggleTask(taskId)).rejects.toThrow(TaskNotFoundError)
    })
  })

  describe('GIVEN task with edge case properties', () => {
    beforeEach(() => {
      const edgeCaseTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440005',
          text: '', // Edge case: empty text (should be invalid, but testing toggle behavior)
          completed: false,
          createdAt: mockDate.toISOString(),
          updatedAt: mockDate.toISOString()
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440006',
          text: 'Very long text: ' + 'a'.repeat(500), // Edge case: maximum length text
          completed: true,
          createdAt: mockDate.toISOString(),
          updatedAt: mockDate.toISOString()
        }
      ]
      localStorage.setItem('todos', JSON.stringify(edgeCaseTasks))
    })

    it('WHEN toggleTask called on task with edge case properties THEN should preserve all properties except completed and updatedAt', async () => {
      // Given: Task with maximum length text
      const taskId = '550e8400-e29b-41d4-a716-446655440006'
      const expectedText = 'Very long text: ' + 'a'.repeat(500)
      
      // When: Toggling task
      const toggledTask = await taskService.toggleTask(taskId)
      
      // Then: Should preserve all properties correctly
      expect(toggledTask).toMatchObject({
        id: taskId,
        text: expectedText, // preserved
        completed: false, // toggled from true to false
        createdAt: mockDate, // preserved
        updatedAt: toggleDate // updated
      })
      
      expect(toggledTask.text).toHaveLength(516) // 'Very long text: ' (16) + 'a' * 500
    })
  })

  describe('Contract Compliance', () => {
    it('WHEN toggleTask is called THEN should return Promise<Task>', async () => {
      // Given: Valid task ID
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Calling toggleTask
      const result = taskService.toggleTask(taskId)
      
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

    it('WHEN toggleTask accepts string id THEN should use correct parameter type', async () => {
      // Given: String ID parameter
      const taskId: string = '550e8400-e29b-41d4-a716-446655440001'
      
      // When: Calling toggleTask with string parameter
      const task = await taskService.toggleTask(taskId)
      
      // Then: Should accept string parameter and return Task
      expect(task.id).toBe(taskId)
    })

    it('WHEN toggleTask toggles completion THEN should only change completed and updatedAt fields', async () => {
      // Given: Task with known state
      const taskId = '550e8400-e29b-41d4-a716-446655440001'
      const originalText = 'Incomplete task 1'
      
      // When: Toggling task
      const toggledTask = await taskService.toggleTask(taskId)
      
      // Then: Should only change specified fields
      expect(toggledTask.id).toBe(taskId) // unchanged
      expect(toggledTask.text).toBe(originalText) // unchanged
      expect(toggledTask.completed).toBe(true) // changed from false
      expect(toggledTask.createdAt).toEqual(mockDate) // unchanged
      expect(toggledTask.updatedAt).toEqual(toggleDate) // changed
    })

    it('WHEN toggleTask operates on different completion states THEN should invert boolean correctly', async () => {
      // Given: Incomplete task
      const incompleteId = '550e8400-e29b-41d4-a716-446655440001'
      const completeId = '550e8400-e29b-41d4-a716-446655440003'
      
      // When: Toggling incomplete task
      const toggledIncomplete = await taskService.toggleTask(incompleteId)
      
      // Then: Should become complete
      expect(toggledIncomplete.completed).toBe(true)
      
      // When: Toggling complete task
      const toggledComplete = await taskService.toggleTask(completeId)
      
      // Then: Should become incomplete
      expect(toggledComplete.completed).toBe(false)
    })
  })
})