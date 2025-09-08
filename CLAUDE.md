# Claude Code Instructions: Todo Application

## Project Overview
Todo application built with Next.js App Router, TypeScript, and Tailwind CSS. Single-user task management with localStorage persistence.

## Current Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript 5.0+
- **Styling**: Tailwind CSS 3
- **State**: React hooks + localStorage
- **Testing**: Jest, React Testing Library, Playwright
- **Storage**: Browser localStorage (JSON serialization)

## Architecture Principles
- Library-first: Core logic in `src/lib/todo-lib/`
- Test-driven: RED-GREEN-Refactor cycle enforced
- Single data model: Task entity only
- Direct framework usage: No wrapper abstractions
- Frontend-only: No backend required

## Current Implementation Status
- **Phase**: Planning complete, ready for implementation
- **Branch**: `001-todo`
- **Spec**: `/specs/001-todo/spec.md`
- **Plan**: `/specs/001-todo/plan.md`

## Development Commands
```bash
# Development
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server

# Testing (TDD required)
npm test            # Run unit tests
npm run test:watch  # Watch mode
npm run test:e2e    # Playwright E2E tests
npm run test:a11y   # Accessibility tests

# Code Quality
npm run lint        # ESLint
npm run type-check  # TypeScript checking
npm run format      # Prettier formatting
```

## Required Project Structure
```
src/
├── lib/
│   └── todo-lib/           # Core task management library
│       ├── types.ts        # Task interfaces
│       ├── service.ts      # TaskService implementation  
│       ├── storage.ts      # localStorage operations
│       └── index.ts        # Library exports
├── components/
│   ├── TaskItem.tsx        # Individual task component
│   ├── TaskList.tsx        # Task list display
│   ├── TaskInput.tsx       # Task creation form
│   └── TodoApp.tsx         # Main application component
└── app/
    ├── layout.tsx          # Root layout
    ├── page.tsx            # Home page
    └── globals.css         # Global styles

tests/
├── lib/
│   └── todo-lib.test.ts    # Library unit tests
├── components/
│   └── *.test.tsx          # Component tests
└── e2e/
    └── todo.spec.ts        # End-to-end tests
```

## TDD Requirements (NON-NEGOTIABLE)
1. **Always write failing tests first** before any implementation
2. **Commit tests before implementation** to show RED phase
3. **Test order**: Contract → Integration → E2E → Unit
4. **Real dependencies**: Use actual localStorage, real DOM
5. **No mocking** storage or core dependencies

## Task Entity Contract
```typescript
interface Task {
  id: string;           // UUID v4
  text: string;         // 1-500 characters
  completed: boolean;   // Default false
  createdAt: Date;      // Immutable
  updatedAt: Date;      // Updates on changes
}
```

## Service Contract
```typescript
interface TaskServiceContract {
  getTasks(): Promise<Task[]>;
  createTask(request: {text: string}): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  toggleTask(id: string): Promise<Task>;
}
```

## Error Handling
- **QuotaExceededError**: Show cleanup suggestion
- **TaskNotFoundError**: Graceful degradation
- **StorageUnavailableError**: Memory-only mode
- **InvalidTaskTextError**: User-friendly validation

## Performance Targets
- Initial load: <1 second
- Task operations: <100ms
- UI updates: <16ms (60fps)
- Storage operations: <50ms

## Accessibility Requirements
- Keyboard navigation (Tab, Enter, Space)
- Screen reader compatibility
- ARIA labels and roles
- WCAG 2.1 AA compliance
- Focus management

## Recent Changes
1. ✅ Feature specification created
2. ✅ Implementation plan completed
3. ⏳ Ready for task generation phase

## Next Steps
1. Run `/tasks` command to generate implementation tasks
2. Follow TDD cycle for each task
3. Implement core todo-lib first
4. Build UI components second
5. Add integration tests last

## Testing Notes
- Use `@testing-library/react` for component tests
- Use `@testing-library/jest-dom` for DOM assertions
- Use `@testing-library/user-event` for user interactions
- Use Playwright for E2E scenarios
- All tests must pass before implementation

## Styling Guidelines
- Use Tailwind utility classes
- Mobile-first responsive design
- Dark/light mode support (future enhancement)
- Consistent spacing and typography
- Accessible color contrast

---
*Updated: 2025-09-07 | Version: 1.0.0 | Claude Code Context File*