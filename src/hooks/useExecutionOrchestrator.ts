import { useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '@/store';
import { useSQLParser } from './useSQLParser';
import type { ExecutionStep, FromClause, JoinClause, WhereClause, SelectClause, LimitClause, CTEClause, WindowClause } from '@/types/sql.types';
import { ANIMATION_DURATIONS } from '@/constants/animations';
import { evaluateWhereClause, limitRows } from '@/utils/dataEvaluator';
import type { DataRow } from '@/types/data.types';

interface UseExecutionOrchestratorReturn {
  run: () => void;
  pause: () => void;
  resume: () => void;
  step: () => void;
  reset: () => void;
  isRunning: boolean;
  currentStep: ExecutionStep | null;
}

// Helper to animate through rows with pill highlight
const animateRowHighlight = async (
  rows: DataRow[],
  highlightRow: (rowId: string | null) => void,
  delayPerRow: number
): Promise<void> => {
  for (const row of rows) {
    highlightRow(row._id);
    await new Promise((resolve) => setTimeout(resolve, delayPerRow));
  }
  highlightRow(null);
};

export function useExecutionOrchestrator(): UseExecutionOrchestratorReturn {
  const { executionSteps, isValid } = useSQLParser();

  const steps = useAppStore((state) => state.steps);
  const currentStepIndex = useAppStore((state) => state.currentStepIndex);
  const status = useAppStore((state) => state.status);
  const playbackSpeed = useAppStore((state) => state.playbackSpeed);

  const setSteps = useAppStore((state) => state.setSteps);
  const startExecution = useAppStore((state) => state.startExecution);
  const pauseExecution = useAppStore((state) => state.pauseExecution);
  const resumeExecution = useAppStore((state) => state.resumeExecution);
  const stepForward = useAppStore((state) => state.stepForward);
  const resetExecution = useAppStore((state) => state.resetExecution);
  const completeStep = useAppStore((state) => state.completeStep);
  const setStepStatus = useAppStore((state) => state.setStepStatus);

  const initializePrimaryGrid = useAppStore((state) => state.initializePrimaryGrid);
  const initializeSecondaryGrid = useAppStore((state) => state.initializeSecondaryGrid);
  const filterRows = useAppStore((state) => state.filterRows);
  const performJoin = useAppStore((state) => state.performJoin);
  const highlightColumns = useAppStore((state) => state.highlightColumns);
  const highlightRow = useAppStore((state) => state.highlightRow);
  const resetVisualizer = useAppStore((state) => state.reset);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isExecutingRef = useRef(false);
  const currentStep = currentStepIndex >= 0 ? steps[currentStepIndex] : null;

  const executeStep = useCallback(
    async (step: ExecutionStep, stepIdx: number): Promise<DataRow[]> => {
      setStepStatus(stepIdx, 'executing');

      const baseDuration = ANIMATION_DURATIONS[step.animationType];
      const actualDuration = baseDuration / playbackSpeed;

      const result: DataRow[] = [];

      switch (step.type) {
        case 'CTE': {
          // CTE creates a temporary named result set
          // The cteClause contains: name, columns, query
          const cteData = step.parsed as CTEClause;

          // For visualization, we show the CTE as spawning a separate "virtual table"
          // Show CTE name being created
          console.log(`Creating CTE: ${cteData.name}`);

          // Animate showing CTE creation
          await new Promise((resolve) => setTimeout(resolve, actualDuration / 2));

          // Flash highlight to indicate CTE is being processed
          const freshState = useAppStore.getState();
          if (freshState.primaryGrid) {
            const rowDelay = Math.min(50, actualDuration / freshState.primaryGrid.rows.length);
            await animateRowHighlight(freshState.primaryGrid.rows.slice(0, 3), highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'FROM': {
          const fromClause = step.parsed as FromClause;
          initializePrimaryGrid(fromClause.table);

          // Animate through rows as they appear
          await new Promise((resolve) => setTimeout(resolve, 200));
          const freshState = useAppStore.getState();
          if (freshState.primaryGrid) {
            const rowDelay = Math.min(100, actualDuration / freshState.primaryGrid.rows.length);
            await animateRowHighlight(freshState.primaryGrid.rows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'JOIN': {
          const joinClause = step.parsed as JoinClause;
          initializeSecondaryGrid(joinClause.table);

          // Wait for secondary grid to initialize then perform join
          await new Promise((resolve) => setTimeout(resolve, actualDuration / 2));

          performJoin(
            joinClause.joinType,
            joinClause.condition.leftColumn,
            joinClause.condition.rightColumn
          );

          // Animate through joined rows
          await new Promise((resolve) => setTimeout(resolve, 200));
          const freshState = useAppStore.getState();
          if (freshState.joinedGrid) {
            const rowDelay = Math.min(80, actualDuration / freshState.joinedGrid.rows.length);
            await animateRowHighlight(freshState.joinedGrid.rows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'WHERE': {
          const whereClause = step.parsed as WhereClause;
          const freshState = useAppStore.getState();
          const gridToFilter = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToFilter) {
            const visibleRows = gridToFilter.rows.filter((r) => gridToFilter.visibleRows.has(r._id));
            const { filtered } = evaluateWhereClause(visibleRows, whereClause);

            // Animate through each row with pill highlight
            const rowDelay = Math.min(150, actualDuration / visibleRows.length);
            for (const row of visibleRows) {
              highlightRow(row._id);
              await new Promise((resolve) => setTimeout(resolve, rowDelay / playbackSpeed));
            }
            highlightRow(null);

            // Now filter the rows
            filterRows(filtered, freshState.joinedGrid ? 'joined' : 'primary');
          }
          break;
        }

        case 'GROUP_BY': {
          // Group by clusters rows with same values together
          const freshState = useAppStore.getState();
          const gridToGroup = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToGroup) {
            const visibleRows = gridToGroup.rows.filter((r) => gridToGroup.visibleRows.has(r._id));
            const rowDelay = Math.min(100, actualDuration / visibleRows.length);
            await animateRowHighlight(visibleRows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'HAVING': {
          // HAVING filters groups (similar to WHERE but after GROUP BY)
          const freshState = useAppStore.getState();
          const gridToFilter = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToFilter) {
            const visibleRows = gridToFilter.rows.filter((r) => gridToFilter.visibleRows.has(r._id));
            const rowDelay = Math.min(120, actualDuration / visibleRows.length);
            await animateRowHighlight(visibleRows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'WINDOW': {
          // Window functions compute values across sets of rows
          const windowClause = step.parsed as WindowClause;
          const freshState = useAppStore.getState();
          const gridToProcess = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToProcess) {
            const visibleRows = gridToProcess.rows.filter((r) => gridToProcess.visibleRows.has(r._id));

            // Animate window function scanning through rows
            // This shows the "window" moving over the data
            const rowDelay = Math.min(200, actualDuration / visibleRows.length);

            // For each window function, scan through the rows
            for (let wfIndex = 0; wfIndex < windowClause.functions.length; wfIndex++) {
              const windowFunc = windowClause.functions[wfIndex];
              console.log(`Executing window function: ${windowFunc.functionType}`);

              // Show scanning animation - the window "frame" moving over rows
              for (let i = 0; i < visibleRows.length; i++) {
                highlightRow(visibleRows[i]._id);
                await new Promise((resolve) => setTimeout(resolve, rowDelay / playbackSpeed));
              }
            }
            highlightRow(null);
          }
          break;
        }

        case 'SELECT': {
          const selectClause = step.parsed as SelectClause;
          const columns = selectClause.columns.map((c) => c.expression);
          const freshState = useAppStore.getState();

          // Highlight columns with animation
          if (freshState.primaryGrid) highlightColumns(columns, 'primary');
          if (freshState.secondaryGrid) highlightColumns(columns, 'secondary');

          // Animate through rows to show selection
          const gridToSelect = freshState.joinedGrid || freshState.primaryGrid;
          if (gridToSelect) {
            const visibleRows = gridToSelect.rows.filter((r) => gridToSelect.visibleRows.has(r._id));
            const rowDelay = Math.min(80, actualDuration / visibleRows.length);
            await animateRowHighlight(visibleRows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'DISTINCT': {
          // Animate through rows showing deduplication
          const freshState = useAppStore.getState();
          const gridToDedup = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToDedup) {
            const visibleRows = gridToDedup.rows.filter((r) => gridToDedup.visibleRows.has(r._id));
            const rowDelay = Math.min(100, actualDuration / visibleRows.length);
            await animateRowHighlight(visibleRows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'ORDER_BY': {
          // Visual reordering animation - scan through rows
          const freshState = useAppStore.getState();
          const gridToOrder = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToOrder) {
            const visibleRows = gridToOrder.rows.filter((r) => gridToOrder.visibleRows.has(r._id));
            const rowDelay = Math.min(100, actualDuration / visibleRows.length);
            await animateRowHighlight(visibleRows, highlightRow, rowDelay / playbackSpeed);
          }
          break;
        }

        case 'LIMIT': {
          const limitClause = step.parsed as LimitClause;
          const freshState = useAppStore.getState();
          const gridToLimit = freshState.joinedGrid || freshState.primaryGrid;

          if (gridToLimit) {
            const visibleRows = gridToLimit.rows.filter((r) =>
              gridToLimit.visibleRows.has(r._id)
            );

            // Animate through rows to show which ones will be kept
            const rowDelay = Math.min(100, actualDuration / visibleRows.length);
            for (let i = 0; i < visibleRows.length; i++) {
              highlightRow(visibleRows[i]._id);
              await new Promise((resolve) => setTimeout(resolve, rowDelay / playbackSpeed));
            }
            highlightRow(null);

            const { removed } = limitRows(
              visibleRows,
              limitClause.count,
              limitClause.offset
            );
            filterRows(removed, freshState.joinedGrid ? 'joined' : 'primary');
          }
          break;
        }

        default:
          break;
      }

      // Small delay before completing
      await new Promise((resolve) => {
        timeoutRef.current = setTimeout(resolve, 100);
      });

      return result;
    },
    [
      playbackSpeed,
      setStepStatus,
      initializePrimaryGrid,
      initializeSecondaryGrid,
      filterRows,
      performJoin,
      highlightColumns,
      highlightRow,
    ]
  );

  // Reset executing flag when status changes to completed or idle
  useEffect(() => {
    if (status === 'completed' || status === 'idle') {
      isExecutingRef.current = false;
    }
  }, [status]);

  // Auto-advance execution
  useEffect(() => {
    if (status !== 'running' || currentStepIndex < 0 || !currentStep || isExecutingRef.current) {
      return;
    }

    isExecutingRef.current = true;

    const runCurrentStep = async () => {
      try {
        const result = await executeStep(currentStep, currentStepIndex);
        completeStep(currentStepIndex, result);

        // Auto-advance to next step or complete execution
        const state = useAppStore.getState();
        if (currentStepIndex < state.steps.length - 1) {
          setTimeout(() => {
            isExecutingRef.current = false;
            stepForward();
          }, 150);
        } else {
          // Last step completed - call stepForward to set status to 'completed'
          setTimeout(() => {
            isExecutingRef.current = false;
            stepForward(); // This will set status to 'completed' in the store
          }, 150);
        }
      } catch (error) {
        console.error('Execution error:', error);
        isExecutingRef.current = false;
      }
    };

    runCurrentStep();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [status, currentStepIndex, currentStep, executeStep, completeStep, stepForward]);

  const run = useCallback(() => {
    if (!isValid || executionSteps.length === 0) return;

    // Reset visualizer and set steps
    resetVisualizer();
    setSteps(executionSteps);

    // Start execution
    setTimeout(() => {
      startExecution();
    }, 100);
  }, [isValid, executionSteps, resetVisualizer, setSteps, startExecution]);

  const reset = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    highlightRow(null);
    resetExecution();
    resetVisualizer();
  }, [resetExecution, resetVisualizer, highlightRow]);

  return {
    run,
    pause: pauseExecution,
    resume: resumeExecution,
    step: stepForward,
    reset,
    isRunning: status === 'running',
    currentStep,
  };
}
