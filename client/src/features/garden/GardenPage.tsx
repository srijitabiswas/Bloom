import { motion } from 'motion/react';
import { Award } from 'lucide-react';
import clsx from 'clsx';
import { useGarden } from './api';
import { GardenStageArt, STAGE_LABELS, STAGE_ORDER } from './GardenStageArt';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export default function GardenPage() {
  const { data: garden, isLoading, isError } = useGarden();
  const prefersReducedMotion = usePrefersReducedMotion();

  if (isLoading) return <p className="text-ink-soft text-sm">Loading your garden…</p>;
  if (isError || !garden) {
    return (
      <p className="text-coral text-sm">
        Couldn't load your garden. If this is a fresh install, make sure <code>MONGODB_URI</code> is set.
      </p>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-ink mb-1">Your garden</h1>
      <p className="text-ink-soft mb-8">Every finished task and logged habit helps something grow here.</p>

      <motion.div
        key={garden.stage}
        initial={prefersReducedMotion ? {} : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="bg-surface rounded-xl shadow-md border border-border p-8 flex flex-col items-center text-center mb-8"
      >
        <GardenStageArt stage={garden.stage} />
        <p className="font-display text-2xl text-ink mt-2">{STAGE_LABELS[garden.stage]}</p>
        <p className="font-mono text-sm text-ink-soft mt-1">{garden.points} points</p>
        {garden.nextStage && (
          <p className="text-xs text-ink-soft mt-3">
            {garden.pointsToNext} more to reach <strong>{STAGE_LABELS[garden.nextStage]}</strong>
          </p>
        )}
        {!garden.nextStage && <p className="text-xs text-ink-soft mt-3">You've reached the top stage. 🌲</p>}
      </motion.div>

      <div className="flex items-center justify-center gap-2 mb-8">
        {STAGE_ORDER.map((stage) => (
          <div
            key={stage}
            className={clsx(
              'w-2 h-2 rounded-full',
              STAGE_ORDER.indexOf(stage) <= STAGE_ORDER.indexOf(garden.stage) ? 'bg-sage' : 'bg-surface-alt',
            )}
          />
        ))}
      </div>

      <h2 className="text-sm font-semibold text-ink-soft uppercase tracking-wide mb-3">Milestones</h2>
      <div className="space-y-2">
        {garden.achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={clsx(
              'flex items-center gap-3 rounded-md p-3 border',
              achievement.unlocked ? 'bg-lavender border-primary/20' : 'bg-surface border-border opacity-60',
            )}
          >
            <Award size={16} className={achievement.unlocked ? 'text-primary' : 'text-ink-soft'} />
            <span className="text-sm text-ink">{achievement.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
