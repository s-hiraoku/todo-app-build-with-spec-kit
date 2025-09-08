import { Metadata } from 'next';
import { TodoApp } from '@/components/TodoApp';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Manage your tasks efficiently with our simple and intuitive todo application.',
};

export default function HomePage() {
  return <TodoApp />;
}
