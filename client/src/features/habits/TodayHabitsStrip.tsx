import clsx from 'clsx';
import type { Habit } from '../../types';
import { useToggleHabitToday } from './hooks';

export function TodayHabitsStrip({ habits }: { habits: Habit[] }) {
  const toggleToday = useToggleHabitToday();

  if (habits.length === 0) return null;

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-border p-4 mb-6">
      <p className="text-xs font-semibold text-ink-soft uppercase tracking-wide mb-3">Today's habits</p>
      <div className="flex flex-wrap gap-2">
        {habits.map((habit) => (
          <button
            key={habit._id}
            onClick={() => toggleToday.mutate(habit._id)}
            aria-pressed={habit.completedToday}
            className={clsx(
              'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors',
              habit.completedToday ? 'bg-sage border-sage text-[#233B1A]' : 'border-border text-ink-soft hover:bg-surface-alt',
            )}
          >
            <span>{habit.emoji ?? '•'}</span>
            <span>{habit.name}</span>
            <span>{habit.completedToday ? '✓' : ''}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
