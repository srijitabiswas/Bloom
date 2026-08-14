import type { Variants } from 'motion/react';

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

export const staggerContainer: Variants = {
  animate: { transition: { staggerChildren: 0.04 } },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
};

export const cardHover = {
  whileHover: { scale: 1.015, boxShadow: 'var(--shadow-md)' },
  transition: { type: 'spring' as const, stiffness: 400, damping: 30 },
};

export const modalOverlay: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const modalContent: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 32 } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.12 } },
};

/** Bloom-palette confetti — a celebration should still look like Bloom's, not a generic library's. */
export const CONFETTI_COLORS = ['#7C6A9C', '#F0B8C6', '#93AC85', '#E3B873'];
