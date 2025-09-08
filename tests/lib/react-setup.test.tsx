/**
 * React Testing Library configuration test
 */

import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import React from 'react'

// Simple React component for testing
function TestComponent() {
  return <div data-testid="test-component">Jest Configuration Test</div>
}

describe('React Testing Library Configuration', () => {
  it('should render React components correctly', () => {
    render(<TestComponent />)
    
    const element = screen.getByTestId('test-component')
    expect(element).toBeInTheDocument()
    expect(element).toHaveTextContent('Jest Configuration Test')
  })

  it('should support user events and interactions', async () => {
    const ButtonComponent = () => {
      const [clicked, setClicked] = React.useState(false)
      return (
        <button 
          data-testid="test-button"
          onClick={() => setClicked(true)}
        >
          {clicked ? 'Clicked' : 'Not Clicked'}
        </button>
      )
    }

    render(<ButtonComponent />)
    
    const button = screen.getByTestId('test-button')
    expect(button).toHaveTextContent('Not Clicked')
    
    // Use fireEvent for now (simpler than userEvent)
    const { fireEvent } = await import('@testing-library/react')
    fireEvent.click(button)
    
    expect(button).toHaveTextContent('Clicked')
  })
})