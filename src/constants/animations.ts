import type { AnimationType } from '@/types/sql.types';

export const ANIMATION_DURATIONS: Record<AnimationType, number> = {
  'grid-spawn': 1600,
  'grid-merge': 2400,
  'cube-vaporize': 1200,
  'cube-cluster': 1600,
  'column-highlight': 1000,
  'cube-reorder': 1400,
  'cube-truncate': 800,
  'row-number': 1800,
  'window-scan': 2000,
};

export const STAGGER_DELAYS = {
  cubeSpawn: 0.05,
  cubeVaporize: 0.03,
  cubeReorder: 0.02,
  cubeMerge: 0.04,
} as const;

export const EASINGS = {
  spawn: [0.34, 1.56, 0.64, 1] as const,
  vaporize: [0.55, 0.085, 0.68, 0.53] as const,
  merge: [0.25, 0.46, 0.45, 0.94] as const,
  glow: [0.4, 0, 0.2, 1] as const,
  reorder: [0.25, 0.1, 0.25, 1] as const,
} as const;
