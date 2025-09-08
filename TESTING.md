# Testing Configuration

This document describes the Jest and React Testing Library setup for the todo application.

## Configuration Files

### `jest.config.js`
Main Jest configuration file that uses `next/jest` for seamless Next.js integration:
- **Test Environment**: jsdom for DOM testing
- **Setup Files**: `jest.setup.js` for global test configuration
- **Module Mapping**: Path aliases (`@/*` → `src/*`)
- **File Patterns**: Tests in `tests/**/*.test.{js,jsx,ts,tsx}` and `src/**/*.{test,spec}.{js,jsx,ts,tsx}`
- **Coverage**: Collects from `src/**/*.{js,jsx,ts,tsx}` with appropriate exclusions
- **Static Asset Mocking**: CSS and image files are properly mocked

### `jest.setup.js`
Global test setup and mocks:
- **jest-dom matchers**: Extended DOM assertions
- **Router mocks**: Next.js router and navigation mocks
- **Storage mocks**: localStorage and sessionStorage mocks
- **Browser APIs**: matchMedia, IntersectionObserver, ResizeObserver mocks
- **Global cleanup**: Automatic mock clearing between tests

### `.babelrc`
Babel configuration for JSX transformation:
- Uses `next/babel` preset for Next.js compatibility

## Available Test Commands

```bash
npm test                    # Run all tests once
npm run test:watch         # Run tests in watch mode
npm run test:e2e          # Run Playwright E2E tests (when implemented)
npm run test:a11y         # Run accessibility tests
```

## Test Structure

```
tests/
├── lib/                  # Core library tests
│   ├── basic.test.ts     # Basic Jest configuration test
│   ├── react-setup.test.tsx    # React Testing Library setup test
│   └── comprehensive.test.tsx  # Comprehensive feature test
└── e2e/                 # Playwright E2E tests (future)
    └── todo.spec.ts
```

## Features Tested

### ✅ TypeScript Support
- Full TypeScript compilation and type checking
- Interface definitions and type assertions
- Modern JavaScript features (async/await, destructuring, etc.)

### ✅ React Component Testing
- Component rendering with React Testing Library
- User interaction simulation with `fireEvent` and `userEvent`
- DOM querying and assertions
- State management and effects testing

### ✅ Storage Testing
- localStorage and sessionStorage mocking
- Persistence behavior verification
- Storage quota and availability scenarios

### ✅ Async Operations
- Promise-based operations
- `waitFor` and timeout handling
- Loading states and async data fetching

### ✅ DOM Assertions
- Extended jest-dom matchers
- Accessibility attribute checking
- Visibility and interaction state testing
- Text content and attribute validation

## Best Practices

1. **Use React Testing Library**: Prefer user-centric queries (`getByRole`, `getByText`)
2. **Mock Storage**: Tests use mocked localStorage/sessionStorage for isolation
3. **Clean Setup**: Each test starts with clean mocks and state
4. **Realistic Interactions**: Use `userEvent` over `fireEvent` when possible
5. **Wait for Changes**: Use `waitFor` for async DOM updates

## Next Steps

This configuration is ready for TDD development. The next phase involves:
1. Creating failing tests for todo-lib service contracts
2. Implementing the core business logic
3. Building React components with corresponding tests
4. Adding integration and E2E tests with Playwright