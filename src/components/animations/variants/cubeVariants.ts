import type { Variants } from 'framer-motion';
import { EASINGS, STAGGER_DELAYS } from '@/constants/animations';
import { NEON_COLORS } from '@/constants/colors';

export const cubeSpawnVariants: Variants = {
  hidden: {
    scale: 0,
    opacity: 0,
    rotateX: -90,
    filter: 'blur(10px)',
  },
  visible: {
    scale: 1,
    opacity: 1,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: EASINGS.spawn,
    },
  },
  exit: {
    scale: 0,
    opacity: 0,
    filter: 'blur(20px)',
    transition: {
      duration: 0.4,
      ease: EASINGS.vaporize,
    },
  },
};

export const cubeVaporizeVariants: Variants = {
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
  },
  vaporizing: {
    scale: [1, 1.2, 0],
    opacity: [1, 0.8, 0],
    y: [0, -20, -50],
    filter: ['blur(0px)', 'blur(2px)', 'blur(10px)'],
    transition: {
      duration: 0.8,
      ease: EASINGS.vaporize,
    },
  },
};

export const cubeHighlightVariants: Variants = {
  idle: {
    boxShadow: `0 0 5px ${NEON_COLORS.phosphorGreen}40`,
  },
  highlighted: {
    boxShadow: [
      `0 0 5px ${NEON_COLORS.phosphorGreen}`,
      `0 0 20px ${NEON_COLORS.phosphorGreen}`,
      `0 0 5px ${NEON_COLORS.phosphorGreen}`,
    ],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER_DELAYS.cubeSpawn,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: STAGGER_DELAYS.cubeVaporize,
      staggerDirection: -1,
    },
  },
};
