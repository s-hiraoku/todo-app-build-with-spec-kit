// Debug script for storage
const { TaskService } = require('./src/lib/todo-lib/service');

async function testStorage() {
  console.log('Testing storage...');
  
  const taskService = new TaskService();
  
  // Clear localStorage first
  localStorage.clear();
  console.log('Cleared localStorage');
  
  // Create a task
  const task = await taskService.createTask({ text: 'Test task' });
  console.log('Created task:', task);
  
  // Check localStorage
  const stored = localStorage.getItem('todos');
  console.log('Stored data:', stored);
  
  // Get tasks
  const tasks = await taskService.getTasks();
  console.log('Retrieved tasks:', tasks);
}

testStorage().catch(console.error);