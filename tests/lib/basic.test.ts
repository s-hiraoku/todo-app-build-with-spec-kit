/**
 * Basic test to verify Jest configuration without React components
 */

describe('Jest Basic Configuration', () => {
  it('should run TypeScript tests', () => {
    interface TestInterface {
      name: string
      value: number
    }

    const testObject: TestInterface = {
      name: 'test',
      value: 42
    }

    expect(testObject.name).toBe('test')
    expect(testObject.value).toBe(42)
  })

  it('should support async/await', async () => {
    const promise = Promise.resolve('async test')
    const result = await promise
    expect(result).toBe('async test')
  })

  it('should have localStorage mock available', () => {
    localStorage.setItem('test-key', 'test-value')
    expect(localStorage.getItem('test-key')).toBe('test-value')
  })

  it('should support modern JavaScript features', () => {
    const arr = [1, 2, 3, 4, 5]
    const doubled = arr.map(x => x * 2)
    const evens = doubled.filter(x => x % 2 === 0)
    
    expect(evens).toEqual([2, 4, 6, 8, 10])
  })
})