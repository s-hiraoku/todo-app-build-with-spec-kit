/**
 * Comprehensive test to demonstrate all Jest and React Testing Library features
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import React from 'react'

// Mock a simple component that uses localStorage
const TodoComponent: React.FC = () => {
  const [todos, setTodos] = React.useState<string[]>([])
  const [inputValue, setInputValue] = React.useState('')

  React.useEffect(() => {
    const savedTodos = localStorage.getItem('todos')
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }
  }, [])

  const addTodo = () => {
    if (inputValue.trim()) {
      const newTodos = [...todos, inputValue.trim()]
      setTodos(newTodos)
      localStorage.setItem('todos', JSON.stringify(newTodos))
      setInputValue('')
    }
  }

  return (
    <div>
      <h1 data-testid="title">Todo List</h1>
      <input
        data-testid="todo-input"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Enter a todo"
      />
      <button data-testid="add-button" onClick={addTodo}>
        Add Todo
      </button>
      <ul data-testid="todo-list">
        {todos.map((todo, index) => (
          <li key={index} data-testid={`todo-item-${index}`}>
            {todo}
          </li>
        ))}
      </ul>
    </div>
  )
}

describe('Comprehensive Jest Configuration', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  it('should render components with proper DOM structure', () => {
    render(<TodoComponent />)
    
    expect(screen.getByTestId('title')).toBeInTheDocument()
    expect(screen.getByTestId('todo-input')).toBeInTheDocument()
    expect(screen.getByTestId('add-button')).toBeInTheDocument()
    expect(screen.getByTestId('todo-list')).toBeInTheDocument()
  })

  it('should handle user interactions with fireEvent', () => {
    render(<TodoComponent />)
    
    const input = screen.getByTestId('todo-input')
    const button = screen.getByTestId('add-button')
    
    // Type in the input
    fireEvent.change(input, { target: { value: 'Test todo' } })
    expect(input).toHaveValue('Test todo')
    
    // Click the button
    fireEvent.click(button)
    
    // Check if todo was added
    expect(screen.getByTestId('todo-item-0')).toHaveTextContent('Test todo')
    expect(input).toHaveValue('') // Input should be cleared
  })

  it('should handle user interactions with userEvent', async () => {
    const user = userEvent.setup()
    render(<TodoComponent />)
    
    const input = screen.getByTestId('todo-input')
    const button = screen.getByTestId('add-button')
    
    // Type using userEvent (more realistic)
    await user.type(input, 'Another todo')
    expect(input).toHaveValue('Another todo')
    
    // Click using userEvent
    await user.click(button)
    
    // Wait for the todo to appear
    await waitFor(() => {
      expect(screen.getByTestId('todo-item-0')).toHaveTextContent('Another todo')
    })
    
    expect(input).toHaveValue('')
  })

  it('should work with localStorage', async () => {
    const user = userEvent.setup()
    
    // Pre-populate localStorage
    localStorage.setItem('todos', JSON.stringify(['Existing todo']))
    
    render(<TodoComponent />)
    
    // Should load existing todo
    expect(screen.getByTestId('todo-item-0')).toHaveTextContent('Existing todo')
    
    // Add a new todo
    const input = screen.getByTestId('todo-input')
    const button = screen.getByTestId('add-button')
    
    await user.type(input, 'New todo')
    await user.click(button)
    
    // Check localStorage was updated
    const stored = localStorage.getItem('todos')
    expect(stored).toBeTruthy()
    
    if (stored) {
      const todos = JSON.parse(stored)
      expect(todos).toEqual(['Existing todo', 'New todo'])
    }
  })

  it('should support async operations', async () => {
    const AsyncComponent: React.FC = () => {
      const [data, setData] = React.useState<string | null>(null)
      const [loading, setLoading] = React.useState(false)

      const fetchData = async () => {
        setLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 100))
        setData('Fetched data')
        setLoading(false)
      }

      return (
        <div>
          <button data-testid="fetch-button" onClick={fetchData}>
            Fetch Data
          </button>
          {loading && <div data-testid="loading">Loading...</div>}
          {data && <div data-testid="data">{data}</div>}
        </div>
      )
    }

    const user = userEvent.setup()
    render(<AsyncComponent />)
    
    const button = screen.getByTestId('fetch-button')
    await user.click(button)
    
    // Should show loading
    expect(screen.getByTestId('loading')).toBeInTheDocument()
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByTestId('data')).toBeInTheDocument()
    }, { timeout: 3000 })
    
    expect(screen.getByTestId('data')).toHaveTextContent('Fetched data')
    expect(screen.queryByTestId('loading')).not.toBeInTheDocument()
  })

  it('should support TypeScript features', () => {
    interface User {
      id: number
      name: string
      email: string
    }

    const user: User = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com'
    }

    expect(user.id).toBe(1)
    expect(user.name).toBe('John Doe')
    expect(user.email).toBe('john@example.com')
  })

  it('should have proper jest-dom matchers available', () => {
    render(<TodoComponent />)
    
    const title = screen.getByTestId('title')
    const input = screen.getByTestId('todo-input')
    
    // jest-dom matchers
    expect(title).toBeVisible()
    expect(title).toHaveTextContent('Todo List')
    expect(input).toBeEnabled()
    expect(input).toHaveAttribute('placeholder', 'Enter a todo')
  })
})