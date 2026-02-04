import type { AnimationType } from './sql.types';
import type { DataRow } from './data.types';

export interface AnimationCommand {
  id: string;
  type: AnimationType;
  targets: string[];
  duration: number;
  delay: number;
  payload?: AnimationPayload;
}

export type AnimationPayload =
  | SpawnPayload
  | VaporizePayload
  | MergePayload
  | ClusterPayload
  | HighlightPayload
  | ReorderPayload;

export interface SpawnPayload {
  type: 'spawn';
  gridType: 'primary' | 'secondary';
  staggerDelay: number;
}

export interface VaporizePayload {
  type: 'vaporize';
  reason: 'where' | 'having' | 'distinct' | 'limit';
  rowsToRemove: string[];
}

export interface MergePayload {
  type: 'merge';
  joinType: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  matchedPairs: Array<{ primaryId: string; secondaryId: string }>;
  unmatchedPrimary: string[];
  unmatchedSecondary: string[];
}

export interface ClusterPayload {
  type: 'cluster';
  groups: Array<{
    groupKey: string;
    rowIds: string[];
    position: { x: number; y: number };
  }>;
}

export interface HighlightPayload {
  type: 'highlight';
  columns: string[];
  color: string;
}

export interface ReorderPayload {
  type: 'reorder';
  newOrder: string[];
  direction: 'ASC' | 'DESC';
}

export interface CubeState {
  id: string;
  rowData: DataRow;
  position: { x: number; y: number; z: number };
  color: string;
  opacity: number;
  scale: number;
  isHighlighted: boolean;
  isVaporizing: boolean;
  animationPhase: 'idle' | 'spawning' | 'active' | 'exiting';
}
