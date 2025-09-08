# Tasks: Todo Application

**Input**: Design documents from `/specs/001-todo/`
**Prerequisites**: plan.md (✓), research.md (✓), data-model.md (✓), contracts/ (✓)

## Execution Flow (main)
```
1. Load plan.md from feature directory → ✓
   → Tech stack: Next.js 14, TypeScript, Tailwind CSS
   → Structure: Frontend-only web application
2. Load optional design documents → ✓
   → data-model.md: Task entity extracted
   → contracts/: todo-service.ts, ui-components.ts found
   → research.md: Technical decisions loaded
3. Generate tasks by category → ✓
   → Setup: Next.js project, dependencies, linting
   → Tests: service contracts, component contracts, integration scenarios
   → Core: Task model, TaskService, React components
   → Integration: localStorage storage, error handling
   → Polish: E2E tests, accessibility, performance
4. Apply task rules → ✓
   → [P] marked for independent files
   → TDD enforced (tests before implementation)
5. Number tasks sequentially → ✓
6. Generate dependency graph → ✓
7. Create parallel execution examples → ✓
8. Validate task completeness → ✓
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
**Next.js App Router Structure** (frontend-only web application):
```
src/
├── lib/
│   └── todo-lib/           # Core task management library
├── components/             # React UI components
└── app/                    # Next.js App Router pages

tests/
├── lib/                    # Library unit tests
├── components/             # Component tests
└── e2e/                    # End-to-end tests
```

## Phase 3.1: Setup
- [ ] T001 Initialize Next.js 14 project with TypeScript and Tailwind CSS in repository root
- [ ] T002 [P] Configure ESLint, Prettier, and TypeScript strict mode in eslint.config.js, prettier.config.js, tsconfig.json
- [ ] T003 [P] Set up Jest and React Testing Library configuration in jest.config.js, jest.setup.js

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests for todo-service.ts
- [ ] T004 [P] Contract test TaskService.getTasks() in tests/lib/todo-service.contract.test.ts
- [ ] T005 [P] Contract test TaskService.createTask() in tests/lib/todo-service-create.contract.test.ts
- [ ] T006 [P] Contract test TaskService.updateTask() in tests/lib/todo-service-update.contract.test.ts
- [ ] T007 [P] Contract test TaskService.deleteTask() in tests/lib/todo-service-delete.contract.test.ts
- [ ] T008 [P] Contract test TaskService.toggleTask() in tests/lib/todo-service-toggle.contract.test.ts
- [ ] T009 [P] Contract test TaskService error handling in tests/lib/todo-service-errors.contract.test.ts

### Contract Tests for ui-components.ts
- [ ] T010 [P] Contract test TaskItem props and events in tests/components/TaskItem.contract.test.tsx
- [ ] T011 [P] Contract test TaskList props and rendering in tests/components/TaskList.contract.test.tsx
- [ ] T012 [P] Contract test TaskInput submission in tests/components/TaskInput.contract.test.tsx
- [ ] T013 [P] Contract test TodoApp integration in tests/components/TodoApp.contract.test.tsx

### Integration Tests from quickstart.md scenarios
- [ ] T014 [P] Integration test "Create First Task" scenario in tests/integration/create-task.integration.test.ts
- [ ] T015 [P] Integration test "Complete Task" scenario in tests/integration/complete-task.integration.test.ts
- [ ] T016 [P] Integration test "View Multiple Tasks" scenario in tests/integration/view-tasks.integration.test.ts
- [ ] T017 [P] Integration test "Delete Task" scenario in tests/integration/delete-task.integration.test.ts
- [ ] T018 [P] Integration test "Empty Task Prevention" in tests/integration/validation.integration.test.ts
- [ ] T019 [P] Integration test "Storage Persistence" in tests/integration/storage-persistence.integration.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Data Model and Types
- [ ] T020 [P] Task interface and validation types in src/lib/todo-lib/types.ts
- [ ] T021 [P] Task validation functions in src/lib/todo-lib/validation.ts
- [ ] T022 [P] Custom error classes in src/lib/todo-lib/errors.ts

### Storage Layer
- [ ] T023 [P] localStorage wrapper with error handling in src/lib/todo-lib/storage.ts

### Service Layer
- [ ] T024 TaskService implementation in src/lib/todo-lib/service.ts (depends on T020-T023)
- [ ] T025 TaskService integration with storage in src/lib/todo-lib/service.ts (depends on T024)

### Library Entry Point
- [ ] T026 Export all library functions in src/lib/todo-lib/index.ts (depends on T020-T025)

### React Components
- [ ] T027 [P] TaskItem component with accessibility in src/components/TaskItem.tsx
- [ ] T028 [P] TaskInput component with validation in src/components/TaskInput.tsx
- [ ] T029 TaskList component in src/components/TaskList.tsx (depends on T027)
- [ ] T030 TodoApp main component with state management in src/components/TodoApp.tsx (depends on T026-T029)

### Next.js App Structure
- [ ] T031 Root layout with Tailwind CSS in src/app/layout.tsx
- [ ] T032 Home page with TodoApp integration in src/app/page.tsx (depends on T030)
- [ ] T033 Global CSS styles with Tailwind in src/app/globals.css

## Phase 3.4: Integration

### Error Handling and User Feedback
- [ ] T034 Toast notification system in src/components/Toast.tsx
- [ ] T035 Error boundary component in src/components/ErrorBoundary.tsx
- [ ] T036 Integrate error handling across all components (depends on T034-T035)

### Performance Optimization
- [ ] T037 [P] Implement React.memo for TaskItem in src/components/TaskItem.tsx
- [ ] T038 [P] Add useMemo for task filtering/sorting in src/components/TodoApp.tsx

## Phase 3.5: Polish

### End-to-End Tests
- [ ] T039 [P] E2E test full todo workflow in tests/e2e/todo-workflow.spec.ts
- [ ] T040 [P] E2E test accessibility navigation in tests/e2e/accessibility.spec.ts
- [ ] T041 [P] E2E test performance requirements in tests/e2e/performance.spec.ts
- [ ] T042 [P] E2E test browser compatibility in tests/e2e/browser-compat.spec.ts

### Unit Tests (Post-Implementation)
- [ ] T043 [P] Unit tests for validation functions in tests/lib/validation.unit.test.ts
- [ ] T044 [P] Unit tests for storage operations in tests/lib/storage.unit.test.ts
- [ ] T045 [P] Unit tests for utility functions in tests/lib/utils.unit.test.ts

### Documentation and Cleanup
- [ ] T046 [P] Update CLAUDE.md with implementation details
- [ ] T047 [P] Add JSDoc comments to all public functions
- [ ] T048 Remove console.log statements and debugging code
- [ ] T049 Run linting and fix all warnings
- [ ] T050 Execute quickstart.md validation scenarios

## Dependencies

### Critical Path
1. **Setup** (T001-T003) → **All Other Tasks**
2. **Contract Tests** (T004-T019) → **Implementation** (T020-T038)
3. **Types** (T020-T022) → **Storage** (T023) → **Service** (T024-T026)
4. **Service** (T026) → **Components** (T027-T030) → **App** (T031-T032)
5. **Implementation** (T020-T038) → **Polish** (T039-T050)

### Parallel Execution Blocks
- **Block 1**: T002, T003 (config files)
- **Block 2**: T004-T013 (contract tests - different files)
- **Block 3**: T014-T019 (integration tests - different files) 
- **Block 4**: T020-T023 (core library - different files)
- **Block 5**: T027, T028 (independent components)
- **Block 6**: T034, T035, T037, T038 (optimization - different files)
- **Block 7**: T039-T045 (tests - different files)
- **Block 8**: T046, T047 (documentation - different files)

## Parallel Execution Examples

### Contract Tests Phase
```bash
# Launch T004-T009 together (service contract tests):
Task: "Contract test TaskService.getTasks() in tests/lib/todo-service.contract.test.ts"
Task: "Contract test TaskService.createTask() in tests/lib/todo-service-create.contract.test.ts"
Task: "Contract test TaskService.updateTask() in tests/lib/todo-service-update.contract.test.ts"
Task: "Contract test TaskService.deleteTask() in tests/lib/todo-service-delete.contract.test.ts"
Task: "Contract test TaskService.toggleTask() in tests/lib/todo-service-toggle.contract.test.ts"
Task: "Contract test TaskService error handling in tests/lib/todo-service-errors.contract.test.ts"
```

### Component Implementation Phase
```bash
# Launch T027, T028 together (independent components):
Task: "TaskItem component with accessibility in src/components/TaskItem.tsx"
Task: "TaskInput component with validation in src/components/TaskInput.tsx"
```

### E2E Testing Phase
```bash
# Launch T039-T042 together (E2E tests):
Task: "E2E test full todo workflow in tests/e2e/todo-workflow.spec.ts"
Task: "E2E test accessibility navigation in tests/e2e/accessibility.spec.ts"
Task: "E2E test performance requirements in tests/e2e/performance.spec.ts"
Task: "E2E test browser compatibility in tests/e2e/browser-compat.spec.ts"
```

## Task Generation Rules Applied

1. **From Contracts**:
   - todo-service.ts → 6 contract test tasks (T004-T009) [P]
   - ui-components.ts → 4 contract test tasks (T010-T013) [P]
   - Each service method → implementation task (T024-T026)
   
2. **From Data Model**:
   - Task entity → type definitions (T020-T022) [P]
   - Storage operations → storage layer (T023) [P]
   
3. **From Quickstart Scenarios**:
   - 6 acceptance scenarios → 6 integration tests (T014-T019) [P]
   - Performance/accessibility → specialized E2E tests (T040-T041) [P]

4. **From Plan Structure**:
   - Next.js setup → project initialization (T001-T003)
   - React components → component tasks (T027-T030)
   - App Router → Next.js structure (T031-T033)

## Validation Checklist ✅

- [x] All contracts have corresponding tests (T004-T013)
- [x] Task entity has model tasks (T020-T022)
- [x] All tests come before implementation (Phase 3.2 → 3.3)
- [x] Parallel tasks truly independent (verified file paths)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] TDD enforced: tests must fail before implementation
- [x] Dependencies properly sequenced
- [x] Constitutional principles maintained

## Notes
- **[P] tasks**: Different files, no shared dependencies, can run simultaneously
- **TDD Critical**: All tests in Phase 3.2 MUST fail before proceeding to Phase 3.3
- **Commit strategy**: Commit after each task completion
- **Constitutional compliance**: Library-first architecture, test-driven, simplified patterns

---
*50 tasks generated | 31 parallelizable | Ready for execution*