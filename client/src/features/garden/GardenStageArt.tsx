import type { GardenStage } from '../../types';

const STEM_COLOR = 'var(--color-sage)';
const LEAF_COLOR = 'var(--color-sage-light)';
const PETAL_COLOR = 'var(--color-pink)';
const CENTER_COLOR = 'var(--color-amber)';
const SEED_COLOR = 'var(--color-brown)';
const GROUND_COLOR = 'var(--color-border)';

function Bloom({ x, scale = 1 }: { x: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, 0) scale(${scale})`}>
      <path d={`M40 106 C40 78 38 55 40 34`} stroke={STEM_COLOR} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M40 72 C24 68 22 57 32 53 C40 58 40 67 40 72 Z" fill={LEAF_COLOR} />
      <path d="M40 72 C56 68 58 57 48 53 C40 58 40 67 40 72 Z" fill={LEAF_COLOR} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse key={angle} cx="40" cy="20" rx="8" ry="13" fill={PETAL_COLOR} transform={`rotate(${angle} 40 20)`} />
      ))}
      <circle cx="40" cy="20" r="6" fill={CENTER_COLOR} />
    </g>
  );
}

function Sapling({ x, scale = 1 }: { x: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, 0) scale(${scale})`}>
      <path d="M40 106 C40 70 42 40 40 15" stroke={STEM_COLOR} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="18" r="22" fill={LEAF_COLOR} />
      <circle cx="26" cy="34" r="14" fill={LEAF_COLOR} />
      <circle cx="54" cy="34" r="14" fill={LEAF_COLOR} />
    </g>
  );
}

export function GardenStageArt({ stage }: { stage: GardenStage }) {
  const viewBox = '0 0 220 120';

  if (stage === 'seed') {
    return (
      <svg width="120" height="120" viewBox="0 0 80 120" role="img" aria-label="A seed, waiting to grow">
        <line x1="14" y1="106" x2="66" y2="106" stroke={GROUND_COLOR} strokeWidth="2" />
        <ellipse cx="40" cy="100" rx="10" ry="14" fill={SEED_COLOR} />
      </svg>
    );
  }

  if (stage === 'sprout') {
    return (
      <svg width="120" height="120" viewBox="0 0 80 120" role="img" aria-label="A small sprout">
        <line x1="14" y1="106" x2="66" y2="106" stroke={GROUND_COLOR} strokeWidth="2" />
        <path d="M40 106 C40 90 38 78 40 68" stroke={STEM_COLOR} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M40 88 C28 85 26 76 34 73 C40 77 40 84 40 88 Z" fill={LEAF_COLOR} />
        <path d="M40 88 C52 85 54 76 46 73 C40 77 40 84 40 88 Z" fill={LEAF_COLOR} />
      </svg>
    );
  }

  if (stage === 'flower') {
    return (
      <svg width="120" height="120" viewBox="0 0 80 120" role="img" aria-label="A single flower in bloom">
        <line x1="14" y1="106" x2="66" y2="106" stroke={GROUND_COLOR} strokeWidth="2" />
        <Bloom x={0} />
      </svg>
    );
  }

  if (stage === 'garden') {
    return (
      <svg width="220" height="120" viewBox={viewBox} role="img" aria-label="A small garden of flowers">
        <line x1="10" y1="106" x2="210" y2="106" stroke={GROUND_COLOR} strokeWidth="2" />
        <Bloom x={10} scale={0.75} />
        <Bloom x={75} scale={0.95} />
        <Bloom x={140} scale={0.7} />
      </svg>
    );
  }

  return (
    <svg width="220" height="120" viewBox={viewBox} role="img" aria-label="A small forest">
      <line x1="10" y1="106" x2="210" y2="106" stroke={GROUND_COLOR} strokeWidth="2" />
      <Sapling x={0} scale={0.85} />
      <Bloom x={55} scale={0.6} />
      <Sapling x={95} scale={1.05} />
      <Bloom x={165} scale={0.65} />
    </svg>
  );
}

export const STAGE_LABELS: Record<GardenStage, string> = {
  seed: 'Seed',
  sprout: 'Sprout',
  flower: 'Flower',
  garden: 'Garden',
  forest: 'Forest',
};

export const STAGE_ORDER: GardenStage[] = ['seed', 'sprout', 'flower', 'garden', 'forest'];
