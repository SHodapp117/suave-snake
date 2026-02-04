import type { StateCreator } from 'zustand';
import type { DraggableBlockData } from '@/types/ui.types';

export interface UIState {
  splitRatio: number;
  activeRightView: 'dock' | 'visualizer' | 'split';
  crtEffectEnabled: boolean;
  bloomIntensity: number;
  tutorialActive: boolean;
  tutorialStep: number;
  dragState: {
    isDragging: boolean;
    draggedBlock: DraggableBlockData | null;
    dropTarget: 'editor' | null;
  };

  setSplitRatio: (ratio: number) => void;
  setActiveRightView: (view: 'dock' | 'visualizer' | 'split') => void;
  toggleCRTEffect: () => void;
  setBloomIntensity: (intensity: number) => void;
  startDrag: (block: DraggableBlockData) => void;
  endDrag: () => void;
  setDropTarget: (target: 'editor' | null) => void;
  startTutorial: () => void;
  nextTutorialStep: () => void;
  endTutorial: () => void;
}

export const createUISlice: StateCreator<UIState> = (set, get) => ({
  splitRatio: 40,
  activeRightView: 'split',
  crtEffectEnabled: true,
  bloomIntensity: 70,
  tutorialActive: false,
  tutorialStep: 0,
  dragState: {
    isDragging: false,
    draggedBlock: null,
    dropTarget: null,
  },

  setSplitRatio: (ratio) => set({ splitRatio: Math.max(20, Math.min(80, ratio)) }),

  setActiveRightView: (view) => set({ activeRightView: view }),

  toggleCRTEffect: () => set({ crtEffectEnabled: !get().crtEffectEnabled }),

  setBloomIntensity: (intensity) =>
    set({ bloomIntensity: Math.max(0, Math.min(100, intensity)) }),

  startDrag: (block) =>
    set({
      dragState: {
        isDragging: true,
        draggedBlock: block,
        dropTarget: null,
      },
    }),

  endDrag: () =>
    set({
      dragState: {
        isDragging: false,
        draggedBlock: null,
        dropTarget: null,
      },
    }),

  setDropTarget: (target) =>
    set({
      dragState: {
        ...get().dragState,
        dropTarget: target,
      },
    }),

  startTutorial: () => set({ tutorialActive: true, tutorialStep: 0 }),

  nextTutorialStep: () => set({ tutorialStep: get().tutorialStep + 1 }),

  endTutorial: () => set({ tutorialActive: false, tutorialStep: 0 }),
});
