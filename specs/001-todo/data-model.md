# Data Model: Todo Application

## Core Entities

### Task Entity
```typescript
interface Task {
  id: string;           // UUID v4 for unique identification
  text: string;         // Task description (1-500 characters)
  completed: boolean;   // Task completion status
  createdAt: Date;      // Creation timestamp
  updatedAt: Date;      // Last modification timestamp
}
```

#### Validation Rules
- **id**: Must be valid UUID v4 format, required, immutable after creation
- **text**: Required, non-empty string, 1-500 characters, trimmed whitespace
- **completed**: Required boolean, defaults to false
- **createdAt**: Required, ISO date string, set at creation, immutable
- **updatedAt**: Required, ISO date string, updated on any field change

#### State Transitions
```
[NEW] → text provided → [INCOMPLETE] (completed: false)
[INCOMPLETE] → user marks complete → [COMPLETED] (completed: true)  
[COMPLETED] → user marks incomplete → [INCOMPLETE] (completed: false)
[ANY STATE] → user deletes → [DELETED] (removed from storage)
```

### TaskList Entity
```typescript
interface TaskList {
  tasks: Task[];
  lastModified: Date;
}
```

#### Validation Rules
- **tasks**: Array of valid Task objects, can be empty
- **lastModified**: Updated whenever tasks array changes

## Storage Schema

### localStorage Structure
```typescript
// Key: 'todoApp_tasks'
// Value: JSON stringified TaskList
interface StorageSchema {
  version: number;      // Schema version for future migrations
  data: TaskList;       // The actual task data
}
```

### Migration Strategy
```typescript
interface MigrationPlan {
  v1: {
    // Current schema - no migrations needed yet
    changes: "Initial implementation";
  };
  // Future versions would add migration functions here
}
```

## Business Rules

### Task Creation
1. Generate UUID v4 for new task ID
2. Validate text is non-empty after trimming
3. Set completed = false, timestamps = now
4. Add to tasks array
5. Update TaskList.lastModified
6. Persist to localStorage

### Task Completion Toggle
1. Find task by ID
2. Toggle completed boolean
3. Update task.updatedAt timestamp
4. Update TaskList.lastModified
5. Persist to localStorage

### Task Deletion
1. Find task by ID
2. Remove from tasks array
3. Update TaskList.lastModified
4. Persist to localStorage

### Task Display
1. Retrieve TaskList from localStorage
2. Sort by createdAt (newest first) or completion status
3. Apply any active filters
4. Render with completion status indicators

## Persistence Contract

### Storage Operations
```typescript
interface StorageContract {
  // Load all tasks from localStorage
  loadTasks(): Promise<Task[]>;
  
  // Save all tasks to localStorage
  saveTasks(tasks: Task[]): Promise<void>;
  
  // Add single task
  addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  
  // Update existing task
  updateTask(id: string, updates: Partial<Pick<Task, 'text' | 'completed'>>): Promise<Task>;
  
  // Delete task by ID
  deleteTask(id: string): Promise<void>;
  
  // Check if storage is available
  isStorageAvailable(): boolean;
}
```

### Error Handling
- **QuotaExceededError**: Show user warning, suggest cleanup
- **SecurityError**: Graceful degradation to memory-only mode
- **InvalidDataError**: Clear corrupted data, start fresh
- **NotFoundError**: Return empty array, continue operation

## Data Constraints

### Scale Limits
- Maximum 1000 tasks per user (spec requirement)
- Task text limited to 500 characters
- Total localStorage usage ~100KB for 1000 tasks

### Performance Targets
- Load tasks: <50ms
- Save tasks: <50ms  
- Task operations: <100ms (spec requirement)
- UI updates: <16ms (60fps target)

---

*Data model supports all functional requirements FR-001 through FR-006 from specification.*