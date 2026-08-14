import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useTasks } from './hooks';
import { TaskCard } from './TaskCard';
import { TaskFormModal } from './TaskFormModal';
import { Button } from '../../components/ui/Button';
import { staggerContainer, staggerItem } from '../../lib/motion';

type Filter = 'active' | 'completed' | 'all';

export default function TasksPage() {
  const { data: tasks, isLoading, isError } = useTasks();
  const [filter, setFilter] = useState<Filter>('active');
  const [isModalOpen, setModalOpen] = useState(false);

  const visibleTasks = useMemo(() => {
    if (!tasks) return [];
    if (filter === 'all') return tasks;
    return tasks.filter((task) => task.status === filter);
  }, [tasks, filter]);

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl text-ink">Tasks</h1>
        <Button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5">
          <Plus size={16} /> New task
        </Button>
      </div>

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
          {filter === 'active' ? 'Nothing on your plate right now — add a task to get started.' : 'Nothing here yet.'}
        </p>
      )}

      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-2.5">
        {visibleTasks.map((task) => (
          <motion.div key={task._id} variants={staggerItem}>
            <TaskCard task={task} />
          </motion.div>
        ))}
      </motion.div>

      <TaskFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
