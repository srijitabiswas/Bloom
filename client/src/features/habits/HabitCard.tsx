import { motion } from 'motion/react';
import { Flame, Trash2 } from 'lucide-react';
import type { Habit } from '../../types';
import { useToggleHabitToday, useDeleteHabit } from './hooks';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { cardHover } from '../../lib/motion';
import { WeekDots } from '../../components/ui/WeekDots';

export function HabitCard({ habit }: { habit: Habit }) {
  const toggleToday = useToggleHabitToday();
  const deleteHabit = useDeleteHabit();
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      {...(prefersReducedMotion ? {} : cardHover)}
      className="flex items-center gap-4 rounded-lg bg-surface p-4 shadow-sm border border-border"
    >
      <button
        onClick={() => toggleToday.mutate(habit._id)}
        aria-pressed={habit.completedToday}
        aria-label={habit.completedToday ? `Mark ${habit.name} not done today` : `Mark ${habit.name} done today`}
        className={`w-9 h-9 rounded-full border-2 shrink-0 flex items-center justify-center text-base transition-colors ${
          habit.completedToday ? 'bg-sage border-sage' : 'border-sage bg-transparent'
        }`}
      >
        {habit.emoji ?? ''}
      </button>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-ink">{habit.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Flame size={13} className={habit.streak > 0 ? 'text-amber' : 'text-ink-soft'} />
          <span className="font-mono text-xs text-ink-soft">
            {String(habit.streak).padStart(2, '0')} day{habit.streak === 1 ? '' : 's'}
          </span>
          {habit.longestStreak > habit.streak && (
            <span className="text-xs text-ink-soft">· best {habit.longestStreak}</span>
          )}
        </div>
      </div>

      <WeekDots days={habit.last7Days} />

      <button
        onClick={() => deleteHabit.mutate(habit._id)}
        aria-label={`Archive ${habit.name}`}
        className="text-ink-soft hover:text-coral p-1 rounded-md shrink-0"
      >
        <Trash2 size={16} />
      </button>
    </motion.div>
  );
}
