import type { ReactNode } from 'react';
import clsx from 'clsx';

type Tone = 'amber' | 'coral' | 'sage' | 'lavender' | 'neutral';

const TONE_CLASSES: Record<Tone, string> = {
  amber: 'bg-amber text-[#4A3410]',
  coral: 'bg-coral text-white',
  sage: 'bg-sage text-[#233B1A]',
  lavender: 'bg-lavender text-primary-hover',
  neutral: 'bg-surface-alt text-ink-soft',
};

export function Chip({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        TONE_CLASSES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function priorityTone(priority: string): Tone {
  if (priority === 'critical') return 'coral';
  if (priority === 'high') return 'amber';
  if (priority === 'low') return 'sage';
  return 'lavender';
}
