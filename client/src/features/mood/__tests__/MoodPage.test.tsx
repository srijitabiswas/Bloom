import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MoodPage from '../MoodPage';
import type { Task } from '../../../types';

function makeTask(overrides: Partial<Task>): Task {
  return {
    _id: 'default',
    user: 'u1',
    title: 'Task',
    category: 'personal',
    priority: 'medium',
    tags: [],
    subtasks: [],
    status: 'active',
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

const tasks: Task[] = [
  makeTask({ _id: 't1', title: 'Reply to email', priority: 'low' }),
  makeTask({ _id: 't2', title: 'Finish DBMS assignment', priority: 'critical' }),
];

function renderMoodPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(['tasks'], tasks);
  queryClient.setQueryData(['mood'], []);
  return render(
    <QueryClientProvider client={queryClient}>
      <MoodPage />
    </QueryClientProvider>,
  );
}

describe('MoodPage', () => {
  it('shows no message before a mood is picked', () => {
    renderMoodPage();
    expect(screen.queryByText(/maybe start with/i)).not.toBeInTheDocument();
  });

  it('picking "Great" shows a message and suggests the highest-priority active task', async () => {
    const user = userEvent.setup();
    renderMoodPage();

    await user.click(screen.getByRole('button', { name: /great/i }));

    expect(screen.getByText(/maybe start with/i)).toBeInTheDocument();
    expect(screen.getByText('Finish DBMS assignment')).toBeInTheDocument();
  });

  it('picking "Rough" suggests the lowest-priority task instead', async () => {
    const user = userEvent.setup();
    renderMoodPage();

    await user.click(screen.getByRole('button', { name: /rough/i }));

    expect(screen.getByText('Reply to email')).toBeInTheDocument();
  });
});
