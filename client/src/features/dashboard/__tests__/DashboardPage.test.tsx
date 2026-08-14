import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import DashboardPage from '../DashboardPage';
import type { Habit, MoodEntry, Task } from '../../../types';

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
  makeTask({ _id: 't1', title: 'Low priority task', priority: 'low', status: 'active' }),
  makeTask({ _id: 't2', title: 'Critical task', priority: 'critical', status: 'active' }),
  makeTask({ _id: 't3', title: 'Done one', priority: 'low', status: 'completed' }),
];

const habits: Habit[] = [
  {
    _id: 'h1',
    user: 'u1',
    name: 'Drink water',
    emoji: '💧',
    targetFrequency: 'daily',
    streak: 5,
    longestStreak: 8,
    completedToday: false,
    last7Days: [true, true, true, true, true, false, false],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'h2',
    user: 'u1',
    name: 'Read',
    targetFrequency: 'daily',
    streak: 0,
    longestStreak: 3,
    completedToday: true,
    last7Days: [false, false, false, false, false, false, true],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const todayStr = new Date().toISOString().slice(0, 10);
const moodEntries: MoodEntry[] = [
  { _id: 'm1', user: 'u1', date: todayStr, mood: 'good', createdAt: '', updatedAt: '' },
];

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(['tasks'], tasks);
  queryClient.setQueryData(['currentUser'], { name: 'Sri' });
  queryClient.setQueryData(['habits'], habits);
  queryClient.setQueryData(['mood'], moodEntries);
  queryClient.setQueryData(['garden'], {
    points: 3,
    stage: 'seed',
    nextStage: 'sprout',
    pointsToNext: 2,
    achievements: [],
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardPage (merged Home + Tasks, with the mood/progress/habits widgets)', () => {
  it('shows the greeting, streak badge, add-task button, and garden preview together', () => {
    renderDashboard();
    expect(screen.getByText(/good (morning|afternoon|evening), sri/i)).toBeInTheDocument();
    expect(screen.getByText(/5 day streak/i)).toBeInTheDocument(); // max of the two habits' streaks (5 and 0)
    expect(screen.getByRole('button', { name: /new task/i })).toBeInTheDocument();
    expect(screen.getByText('Seed stage')).toBeInTheDocument();
  });

  it('shows the real completed/total progress count', () => {
    renderDashboard();
    expect(screen.getByText('1')).toBeInTheDocument(); // 1 completed
    expect(screen.getByText('/ 3 done')).toBeInTheDocument(); // out of 3 total
  });

  it('shows today\'s habits by name and reflects today\'s mood selection', () => {
    renderDashboard();
    expect(screen.getByText('Drink water')).toBeInTheDocument();
    expect(screen.getByText('Read')).toBeInTheDocument();
    // 'good' = 🙂 — should be the pressed mood option since that's today's seeded entry
    expect(screen.getByRole('button', { name: 'good' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('sorts active tasks by priority — critical first, even though it was added second', () => {
    renderDashboard();
    const html = document.body.innerHTML;
    expect(html.indexOf('Critical task')).toBeLessThan(html.indexOf('Low priority task'));
  });

  it('switching to the Completed filter shows the completed task instead', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole('button', { name: /^completed$/i }));

    expect(screen.getByText('Done one')).toBeInTheDocument();
    expect(screen.queryByText('Critical task')).not.toBeInTheDocument();
  });

  it('the All filter shows everything', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole('button', { name: /^all$/i }));

    expect(screen.getByText('Critical task')).toBeInTheDocument();
    expect(screen.getByText('Low priority task')).toBeInTheDocument();
    expect(screen.getByText('Done one')).toBeInTheDocument();
  });
});
