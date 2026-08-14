import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HabitCard } from '../HabitCard';
import type { Habit } from '../../../types';

const sampleHabit: Habit = {
  _id: 'habit-1',
  user: 'user-1',
  name: 'Drink water',
  emoji: '💧',
  targetFrequency: 'daily',
  streak: 3,
  longestStreak: 3,
  completedToday: false,
  last7Days: [false, false, false, false, true, true, true],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderHabitCard(habit: Habit) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HabitCard habit={habit} />
    </QueryClientProvider>,
  );
}

describe('HabitCard', () => {
  it('renders the name, streak, and a week dot for each of the last 7 days', () => {
    renderHabitCard(sampleHabit);
    expect(screen.getByText('Drink water')).toBeInTheDocument();
    expect(screen.getByText(/03 days/i)).toBeInTheDocument();
    // 7 accessible day labels, one per WeekDots entry
    expect(screen.getAllByLabelText(/: (done|not done)$/)).toHaveLength(7);
  });

  it('shows a "best" caption only when the personal best beats the current streak', () => {
    renderHabitCard({ ...sampleHabit, streak: 3, longestStreak: 3 });
    expect(screen.queryByText(/best/i)).not.toBeInTheDocument();

    renderHabitCard({ ...sampleHabit, streak: 3, longestStreak: 9 });
    expect(screen.getByText(/best 9/i)).toBeInTheDocument();
  });

  it('toggling today does not throw', async () => {
    const user = userEvent.setup();
    renderHabitCard(sampleHabit);
    await user.click(screen.getByRole('button', { name: /mark drink water done today/i }));
    // Mutation will fail against no real server — that's fine, this only
    // checks the click handler and optimistic-update path don't crash.
  });
});
