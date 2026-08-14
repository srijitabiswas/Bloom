import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Flame } from 'lucide-react';
import { useHabits } from './hooks';
import { HabitCard } from './HabitCard';
import { HabitFormModal } from './HabitFormModal';
import { Button } from '../../components/ui/Button';
import { staggerContainer, staggerItem } from '../../lib/motion';

function summaryFor(doneToday: number, total: number): string {
  if (total === 0) return '';
  if (doneToday === total) return "All done for today — nice consistency.";
  if (doneToday === 0) return "Nothing checked off yet today. Even one counts.";
  return `${doneToday} of ${total} done today.`;
}

export default function HabitsPage() {
  const { data: habits, isLoading, isError } = useHabits();
  const [isModalOpen, setModalOpen] = useState(false);

  const doneToday = useMemo(() => habits?.filter((habit) => habit.completedToday).length ?? 0, [habits]);
  const maxStreak = useMemo(
    () => (habits && habits.length > 0 ? Math.max(...habits.map((habit) => habit.streak)) : 0),
    [habits],
  );

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-1">
        <h1 className="font-display text-3xl text-ink">Habits</h1>
        <Button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5">
          <Plus size={16} /> New habit
        </Button>
      </div>

      {habits && habits.length > 0 && (
        <div className="flex items-center gap-3 mb-6">
          <p className="text-ink-soft">{summaryFor(doneToday, habits.length)}</p>
          {maxStreak > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber bg-surface-alt rounded-full px-2.5 py-1">
              <Flame size={13} /> {maxStreak} day streak
            </span>
          )}
        </div>
      )}

      {isLoading && <p className="text-ink-soft text-sm">Loading habits…</p>}
      {isError && (
        <p className="text-coral text-sm">
          Couldn't load habits. If this is a fresh install, make sure <code>MONGODB_URI</code> is set in{' '}
          <code>server/.env</code>.
        </p>
      )}
      {!isLoading && !isError && habits?.length === 0 && (
        <div className="bg-surface rounded-lg border border-border p-6 mb-2">
          <p className="text-ink mb-1.5">Habits are the small things you want to do every day.</p>
          <p className="text-ink-soft text-sm">
            Drink water, read a page, stretch, journal — add one, and each day there's a quick toggle to mark it
            done. Keep it up and you'll see a streak build right here, and it grows your garden too, same as
            finishing a task.
          </p>
        </div>
      )}

      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-2.5">
        {habits?.map((habit) => (
          <motion.div key={habit._id} variants={staggerItem}>
            <HabitCard habit={habit} />
          </motion.div>
        ))}
      </motion.div>

      <HabitFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
