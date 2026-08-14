import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import { TaskCard } from '../TaskCard';
import type { Task } from '../../../types';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const sampleTask: Task = {
  _id: 'task-1',
  user: 'user-1',
  title: 'Finish the design system doc',
  category: 'Design',
  priority: 'high',
  tags: [],
  subtasks: [],
  status: 'active',
  order: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderTaskCard(task: Task) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(['tasks'], [task]);
  return render(
    <QueryClientProvider client={queryClient}>
      <TaskCard task={task} />
    </QueryClientProvider>,
  );
}

describe('TaskCard', () => {
  it('renders the title and priority', () => {
    renderTaskCard(sampleTask);
    expect(screen.getByText('Finish the design system doc')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('fires confetti and a soft completion toast when completing an active task', async () => {
    const user = userEvent.setup();
    renderTaskCard(sampleTask);

    await user.click(screen.getByRole('button', { name: /mark complete/i }));

    expect(confetti).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ icon: '🌱' }));
    // Whether the checkbox visually flips depends on the *parent* re-rendering
    // with fresh cache data (that's TasksPage's job, tested separately) —
    // an isolated TaskCard only receives whatever `task` prop it was given.
  });

  it('does not fire confetti or a toast when un-completing an already-completed task', async () => {
    const user = userEvent.setup();
    renderTaskCard({ ...sampleTask, status: 'completed', completedAt: new Date().toISOString() });

    await user.click(screen.getByRole('button', { name: /mark incomplete/i }));

    expect(confetti).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
