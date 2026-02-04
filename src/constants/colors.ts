export const NEON_COLORS = {
  phosphorGreen: '#00FF41',
  greenDim: '#00CC33',
  greenGlow: '#00FF4180',
  electricBlue: '#00E5FF',
  blueDim: '#00B8CC',
  blueGlow: '#00E5FF80',
  pink: '#FF00FF',
  black: '#0A0A0A',
  dark: '#1A1A1A',
  gray: '#2A2A2A',
} as const;

export const GRID_COLORS = {
  primary: NEON_COLORS.phosphorGreen,
  secondary: NEON_COLORS.electricBlue,
  merged: NEON_COLORS.pink,
} as const;

export type NeonColor = keyof typeof NEON_COLORS;
export type GridColor = keyof typeof GRID_COLORS;
