import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { useRef } from 'react';
import type { Task } from '../../types';
import { Chip, priorityTone } from '../../components/ui/Chip';
import { useToggleComplete, useDeleteTask } from './hooks';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { CONFETTI_COLORS, cardHover } from '../../lib/motion';

const SOFT_COMPLETION_LINES = [
  "Nice — your garden grew a little.",
  'That counts. One more thing off your plate.',
  'Good pace today.',
  "That's done. Your garden noticed.",
];

function fireConfetti(originEl: HTMLElement) {
  const rect = originEl.getBoundingClientRect();
  void confetti({
    particleCount: 14,
    spread: 50,
    startVelocity: 22,
    scalar: 0.7,
    colors: CONFETTI_COLORS,
    origin: {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    },
  });
}

export function TaskCard({ task }: { task: Task }) {
  const toggleComplete = useToggleComplete();
  const deleteTask = useDeleteTask();
  const checkboxRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isComplete = task.status === 'completed';

  const handleToggle = () => {
    if (!isComplete && checkboxRef.current && !prefersReducedMotion) {
      fireConfetti(checkboxRef.current);
    }
    if (!isComplete) {
      const line = SOFT_COMPLETION_LINES[Math.floor(Math.random() * SOFT_COMPLETION_LINES.length)];
      toast.success(line, { icon: '🌱', duration: 2200 });
    }
    toggleComplete.mutate(task._id);
  };

  return (
    <motion.div
      {...(prefersReducedMotion ? {} : cardHover)}
      className="flex items-start gap-3.5 rounded-lg bg-surface p-4 shadow-sm border border-border"
    >
      <button
        ref={checkboxRef}
        onClick={handleToggle}
        aria-pressed={isComplete}
        aria-label={isComplete ? 'Mark incomplete' : 'Mark complete'}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 transition-colors ${
          isComplete ? 'bg-sage border-sage' : 'border-sage bg-transparent'
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-ink ${isComplete ? 'line-through text-ink-soft' : ''}`}>
          {task.emoji && <span className="mr-1.5">{task.emoji}</span>}
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <Chip tone={priorityTone(task.priority)}>{task.priority}</Chip>
          {task.category && <Chip>{task.category}</Chip>}
          {task.dueDate && (
            <span className="text-xs text-ink-soft">
              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
      <button
        onClick={() => deleteTask.mutate(task._id)}
        aria-label="Delete task"
        className="text-ink-soft hover:text-coral p-1 rounded-md"
      >
        <Trash2 size={16} />
      </button>
    </motion.div>
  );
}
