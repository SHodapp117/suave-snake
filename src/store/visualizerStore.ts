import type { StateCreator } from 'zustand';
import type { DataRow, JoinedRow } from '@/types/data.types';
import type { AnimationCommand } from '@/types/animation.types';
import type { JoinClause } from '@/types/sql.types';
import { getTableData } from '@/data/schema';

export interface GridState {
  tableName: string;
  rows: DataRow[];
  visibleRows: Set<string>;
  highlightedColumns: Set<string>;
}

export interface VisualizerState {
  primaryGrid: GridState | null;
  secondaryGrid: GridState | null;
  joinedGrid: {
    rows: JoinedRow[];
    visibleRows: Set<string>;
    sourceMapping: Map<string, { primary?: string; secondary?: string }>;
  } | null;

  animationQueue: AnimationCommand[];
  currentAnimation: AnimationCommand | null;
  cubePositions: Map<string, { x: number; y: number; z: number }>;
  highlightedRowId: string | null;

  initializePrimaryGrid: (tableName: string) => void;
  initializeSecondaryGrid: (tableName: string) => void;
  filterRows: (rowIds: string[], gridType: 'primary' | 'secondary' | 'joined') => void;
  highlightColumns: (columns: string[], gridType: 'primary' | 'secondary') => void;
  highlightRow: (rowId: string | null) => void;
  performJoin: (joinType: JoinClause['joinType'], leftCol: string, rightCol: string) => void;
  queueAnimation: (command: AnimationCommand) => void;
  completeAnimation: () => void;
  clearAnimationQueue: () => void;
  reset: () => void;
}

export const createVisualizerSlice: StateCreator<VisualizerState> = (set, get) => ({
  primaryGrid: null,
  secondaryGrid: null,
  joinedGrid: null,
  animationQueue: [],
  currentAnimation: null,
  cubePositions: new Map(),
  highlightedRowId: null,

  initializePrimaryGrid: (tableName) => {
    const rows = getTableData(tableName);
    const visibleRows = new Set(rows.map((r) => r._id));

    set({
      primaryGrid: {
        tableName,
        rows,
        visibleRows,
        highlightedColumns: new Set(),
      },
      joinedGrid: null,
    });
  },

  initializeSecondaryGrid: (tableName) => {
    const rows = getTableData(tableName);
    const visibleRows = new Set(rows.map((r) => r._id));

    set({
      secondaryGrid: {
        tableName,
        rows,
        visibleRows,
        highlightedColumns: new Set(),
      },
    });
  },

  filterRows: (rowIdsToHide, gridType) => {
    const state = get();
    const hideSet = new Set(rowIdsToHide);

    if (gridType === 'primary' && state.primaryGrid) {
      const newVisible = new Set(
        [...state.primaryGrid.visibleRows].filter((id) => !hideSet.has(id))
      );
      set({
        primaryGrid: { ...state.primaryGrid, visibleRows: newVisible },
      });
    } else if (gridType === 'secondary' && state.secondaryGrid) {
      const newVisible = new Set(
        [...state.secondaryGrid.visibleRows].filter((id) => !hideSet.has(id))
      );
      set({
        secondaryGrid: { ...state.secondaryGrid, visibleRows: newVisible },
      });
    } else if (gridType === 'joined' && state.joinedGrid) {
      const newVisible = new Set(
        [...state.joinedGrid.visibleRows].filter((id) => !hideSet.has(id))
      );
      set({
        joinedGrid: { ...state.joinedGrid, visibleRows: newVisible },
      });
    }
  },

  highlightColumns: (columns, gridType) => {
    const state = get();
    const highlighted = new Set(columns);

    if (gridType === 'primary' && state.primaryGrid) {
      set({
        primaryGrid: { ...state.primaryGrid, highlightedColumns: highlighted },
      });
    } else if (gridType === 'secondary' && state.secondaryGrid) {
      set({
        secondaryGrid: { ...state.secondaryGrid, highlightedColumns: highlighted },
      });
    }
  },

  highlightRow: (rowId) => {
    set({ highlightedRowId: rowId });
  },

  performJoin: (joinType, leftCol, rightCol) => {
    const { primaryGrid, secondaryGrid } = get();
    if (!primaryGrid || !secondaryGrid) return;

    const joinedRows: JoinedRow[] = [];
    const sourceMapping = new Map<string, { primary?: string; secondary?: string }>();
    const matchedSecondary = new Set<string>();
    let joinIndex = 0;

    // Process primary rows
    for (const pRow of primaryGrid.rows) {
      if (!primaryGrid.visibleRows.has(pRow._id)) continue;

      const pValue = pRow[leftCol];
      let matched = false;

      for (const sRow of secondaryGrid.rows) {
        if (!secondaryGrid.visibleRows.has(sRow._id)) continue;

        const sValue = sRow[rightCol];
        if (pValue === sValue) {
          matched = true;
          matchedSecondary.add(sRow._id);

          const joinedRow: JoinedRow = {
            ...pRow,
            ...sRow,
            _id: `joined-${joinIndex++}`,
            _sourceTable: 'joined',
            _visible: true,
            _primaryRowId: pRow._id,
            _secondaryRowId: sRow._id,
            _joinType: 'matched',
          };

          joinedRows.push(joinedRow);
          sourceMapping.set(joinedRow._id, {
            primary: pRow._id,
            secondary: sRow._id,
          });
        }
      }

      // LEFT JOIN: include unmatched primary rows
      if (!matched && (joinType === 'LEFT' || joinType === 'FULL')) {
        const joinedRow: JoinedRow = {
          ...pRow,
          _id: `joined-${joinIndex++}`,
          _sourceTable: 'joined',
          _visible: true,
          _primaryRowId: pRow._id,
          _secondaryRowId: null,
          _joinType: 'left_only',
        };
        joinedRows.push(joinedRow);
        sourceMapping.set(joinedRow._id, { primary: pRow._id });
      }
    }

    // RIGHT JOIN: include unmatched secondary rows
    if (joinType === 'RIGHT' || joinType === 'FULL') {
      for (const sRow of secondaryGrid.rows) {
        if (!secondaryGrid.visibleRows.has(sRow._id)) continue;
        if (matchedSecondary.has(sRow._id)) continue;

        const joinedRow: JoinedRow = {
          ...sRow,
          _id: `joined-${joinIndex++}`,
          _sourceTable: 'joined',
          _visible: true,
          _primaryRowId: null,
          _secondaryRowId: sRow._id,
          _joinType: 'right_only',
        };
        joinedRows.push(joinedRow);
        sourceMapping.set(joinedRow._id, { secondary: sRow._id });
      }
    }

    set({
      joinedGrid: {
        rows: joinedRows,
        visibleRows: new Set(joinedRows.map((r) => r._id)),
        sourceMapping,
      },
    });
  },

  queueAnimation: (command) => {
    const { animationQueue, currentAnimation } = get();
    if (!currentAnimation) {
      set({ currentAnimation: command });
    } else {
      set({ animationQueue: [...animationQueue, command] });
    }
  },

  completeAnimation: () => {
    const { animationQueue } = get();
    if (animationQueue.length > 0) {
      const [next, ...rest] = animationQueue;
      set({ currentAnimation: next, animationQueue: rest });
    } else {
      set({ currentAnimation: null });
    }
  },

  clearAnimationQueue: () =>
    set({ animationQueue: [], currentAnimation: null }),

  reset: () =>
    set({
      primaryGrid: null,
      secondaryGrid: null,
      joinedGrid: null,
      animationQueue: [],
      currentAnimation: null,
      cubePositions: new Map(),
      highlightedRowId: null,
    }),
});
