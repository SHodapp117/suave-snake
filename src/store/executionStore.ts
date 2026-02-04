import type { StateCreator } from 'zustand';
import type { ExecutionStep } from '@/types/sql.types';
import type { DataRow } from '@/types/data.types';

export type ExecutionStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

export interface ExecutionState {
  steps: ExecutionStep[];
  currentStepIndex: number;
  status: ExecutionStatus;
  stepResults: Map<number, DataRow[]>;
  playbackSpeed: number;

  setSteps: (steps: ExecutionStep[]) => void;
  startExecution: () => void;
  pauseExecution: () => void;
  resumeExecution: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  resetExecution: () => void;
  setPlaybackSpeed: (speed: number) => void;
  completeStep: (stepIndex: number, result: DataRow[]) => void;
  setStepStatus: (stepIndex: number, status: ExecutionStep['status']) => void;
}

export const createExecutionSlice: StateCreator<ExecutionState> = (set, get) => ({
  steps: [],
  currentStepIndex: -1,
  status: 'idle',
  stepResults: new Map(),
  playbackSpeed: 1,

  setSteps: (steps) =>
    set({
      steps,
      currentStepIndex: -1,
      status: 'idle',
      stepResults: new Map(),
    }),

  startExecution: () => {
    const { steps } = get();
    if (steps.length === 0) return;

    set({
      status: 'running',
      currentStepIndex: 0,
      stepResults: new Map(),
    });
  },

  pauseExecution: () => set({ status: 'paused' }),

  resumeExecution: () => {
    const { status } = get();
    if (status === 'paused') {
      set({ status: 'running' });
    }
  },

  stepForward: () => {
    const { currentStepIndex, steps, status } = get();
    if (currentStepIndex < steps.length - 1) {
      set({
        currentStepIndex: currentStepIndex + 1,
        status: status === 'idle' ? 'running' : status,
      });
    } else {
      set({ status: 'completed' });
    }
  },

  stepBackward: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },

  resetExecution: () =>
    set({
      currentStepIndex: -1,
      status: 'idle',
      stepResults: new Map(),
      steps: get().steps.map((step) => ({ ...step, status: 'pending' as const })),
    }),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  completeStep: (stepIndex, result) => {
    const { stepResults, steps } = get();
    const newResults = new Map(stepResults);
    newResults.set(stepIndex, result);

    const updatedSteps = steps.map((step, idx) =>
      idx === stepIndex ? { ...step, status: 'completed' as const } : step
    );

    set({ stepResults: newResults, steps: updatedSteps });
  },

  setStepStatus: (stepIndex, status) => {
    const { steps } = get();
    const updatedSteps = steps.map((step, idx) =>
      idx === stepIndex ? { ...step, status } : step
    );
    set({ steps: updatedSteps });
  },
});
