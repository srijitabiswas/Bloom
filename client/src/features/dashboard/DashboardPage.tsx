import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Flame } from 'lucide-react';
import { useTasks } from '../tasks/hooks';
import { TaskCard } from '../tasks/TaskCard';
import { TaskFormModal } from '../tasks/TaskFormModal';
import { useCurrentUser } from '../auth/hooks';
import { useHabits } from '../habits/hooks';
import { TodayHabitsStrip } from '../habits/TodayHabitsStrip';
import { TodayMoodCard } from '../mood/TodayMoodCard';
import { TodayProgressCard } from './TodayProgressCard';
import { GardenPreviewCard } from '../garden/GardenPreviewCard';
import { Button } from '../../components/ui/Button';
import { staggerContainer, staggerItem } from '../../lib/motion';
import type { TaskPriority } from '../../types';

type Filter = 'active' | 'completed' | 'all';

const PRIORITY_RANK: Record<TaskPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function subtitleFor(activeCount: number): string {
  if (activeCount === 0) return "Nothing on your plate — that's a nice place to be.";
  if (activeCount <= 3) return `${activeCount} task${activeCount === 1 ? '' : 's'} waiting for you.`;
  if (activeCount <= 7) return "It's a full day. Let's take it one step at a time.";
  return "That's a lot on your plate — pick one and start there.";
}

export default function DashboardPage() {
  const { data: user } = useCurrentUser();
  const { data: tasks, isLoading, isError } = useTasks();
  const { data: habits } = useHabits();
  const [filter, setFilter] = useState<Filter>('active');
  const [isModalOpen, setModalOpen] = useState(false);

  const activeCount = useMemo(() => tasks?.filter((task) => task.status === 'active').length ?? 0, [tasks]);
  const completedCount = useMemo(() => tasks?.filter((task) => task.status === 'completed').length ?? 0, [tasks]);
  const totalCount = tasks?.length ?? 0;

  const maxStreak = useMemo(
    () => (habits && habits.length > 0 ? Math.max(...habits.map((habit) => habit.streak)) : 0),
    [habits],
  );

  const visibleTasks = useMemo(() => {
    if (!tasks) return [];
    if (filter === 'all') return tasks;
    const filtered = tasks.filter((task) => task.status === filter);
    // Active tasks lead with what matters most — this answers "what should
    // I do" without needing a separate "your one task" widget.
    if (filter === 'active') {
      return [...filtered].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    }
    return filtered;
  }, [tasks, filter]);

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl text-ink">
            {greeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          {maxStreak > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber bg-surface-alt rounded-full px-2.5 py-1">
              <Flame size={13} /> {maxStreak} day streak
            </span>
          )}
        </div>
        <Button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 shrink-0">
          <Plus size={16} /> New task
        </Button>
      </div>
      <p className="text-ink-soft mb-8">{subtitleFor(activeCount)}</p>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full max-w-2xl">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <TodayMoodCard />
            <TodayProgressCard completed={completedCount} total={totalCount} />
          </div>

          {habits && <TodayHabitsStrip habits={habits} />}

          <div className="flex gap-1 mb-5 bg-surface-alt rounded-md p-1 w-fit">
            {(['active', 'completed', 'all'] as Filter[]).map((option) => (
              <button
                key={option}
                onClick={() => setFilter(option)}
                className={`px-3.5 py-1.5 rounded-sm text-sm font-medium capitalize transition-colors ${
                  filter === option ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {isLoading && <p className="text-ink-soft text-sm">Loading tasks…</p>}
          {isError && (
            <p className="text-coral text-sm">
              Couldn't load tasks. If this is a fresh install, make sure <code>MONGODB_URI</code> is set in{' '}
              <code>server/.env</code>.
            </p>
          )}
          {!isLoading && !isError && visibleTasks.length === 0 && (
            <p className="text-ink-soft text-sm">
              {filter === 'active' ? 'Nothing here — add a task above to get started.' : 'Nothing here yet.'}
            </p>
          )}

          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-2.5">
            {visibleTasks.map((task) => (
              <motion.div key={task._id} variants={staggerItem}>
                <TaskCard task={task} />
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div className="w-full lg:w-72 shrink-0">
          <GardenPreviewCard />
        </div>
      </div>

      <TaskFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
