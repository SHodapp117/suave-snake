import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createSQLSlice, type SQLState } from './sqlStore';
import { createExecutionSlice, type ExecutionState } from './executionStore';
import { createVisualizerSlice, type VisualizerState } from './visualizerStore';
import { createUISlice, type UIState } from './uiStore';

export type AppState = SQLState & ExecutionState & VisualizerState & UIState;

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (...args) => ({
        ...createSQLSlice(...args),
        ...createExecutionSlice(...args),
        ...createVisualizerSlice(...args),
        ...createUISlice(...args),
      }),
      {
        name: 'neon-schema-storage',
        partialize: (state) => ({
          splitRatio: state.splitRatio,
          crtEffectEnabled: state.crtEffectEnabled,
          bloomIntensity: state.bloomIntensity,
          activeRightView: state.activeRightView,
        }),
      }
    ),
    { name: 'NeonSchema' }
  )
);

// Selector hooks for common access patterns
export const useSQLState = () =>
  useAppStore((state) => ({
    rawSQL: state.rawSQL,
    cursorPosition: state.cursorPosition,
    parseErrors: state.parseErrors,
    highlightedClause: state.highlightedClause,
    setRawSQL: state.setRawSQL,
    setCursorPosition: state.setCursorPosition,
    insertAtCursor: state.insertAtCursor,
    clearSQL: state.clearSQL,
  }));

export const useExecutionState = () =>
  useAppStore((state) => ({
    steps: state.steps,
    currentStepIndex: state.currentStepIndex,
    status: state.status,
    playbackSpeed: state.playbackSpeed,
    setSteps: state.setSteps,
    startExecution: state.startExecution,
    pauseExecution: state.pauseExecution,
    resumeExecution: state.resumeExecution,
    stepForward: state.stepForward,
    resetExecution: state.resetExecution,
  }));

export const useVisualizerState = () =>
  useAppStore((state) => ({
    primaryGrid: state.primaryGrid,
    secondaryGrid: state.secondaryGrid,
    joinedGrid: state.joinedGrid,
    currentAnimation: state.currentAnimation,
    initializePrimaryGrid: state.initializePrimaryGrid,
    initializeSecondaryGrid: state.initializeSecondaryGrid,
    filterRows: state.filterRows,
    performJoin: state.performJoin,
    reset: state.reset,
  }));

export const useUIState = () =>
  useAppStore((state) => ({
    splitRatio: state.splitRatio,
    activeRightView: state.activeRightView,
    crtEffectEnabled: state.crtEffectEnabled,
    dragState: state.dragState,
    setSplitRatio: state.setSplitRatio,
    setActiveRightView: state.setActiveRightView,
    toggleCRTEffect: state.toggleCRTEffect,
    startDrag: state.startDrag,
    endDrag: state.endDrag,
  }));
