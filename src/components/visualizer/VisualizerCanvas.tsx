import { memo } from 'react';
import { DataGrid } from './DataGrid';
import { JoinProcessor } from './JoinProcessor';
import { ExecutionTimeline } from './ExecutionTimeline';
import { OperationPanel } from './OperationPanel';
import { useAppStore } from '@/store';
import type { JoinClause } from '@/types/sql.types';

export const VisualizerCanvas = memo(function VisualizerCanvas() {
  const steps = useAppStore((state) => state.steps);
  const currentStepIndex = useAppStore((state) => state.currentStepIndex);
  const status = useAppStore((state) => state.status);
  const primaryGrid = useAppStore((state) => state.primaryGrid);
  const secondaryGrid = useAppStore((state) => state.secondaryGrid);
  const joinedGrid = useAppStore((state) => state.joinedGrid);

  const currentStep = currentStepIndex >= 0 ? steps[currentStepIndex] : null;
  const isJoinStep = currentStep?.type === 'JOIN';

  // Check if we have a join in the steps
  const joinStep = steps.find((s) => s.type === 'JOIN');

  return (
    <div className="h-full flex flex-col bg-terminal-blue-dark p-4 gap-3">
      {/* Top Section: Operation Panel + Timeline */}
      <div className="flex gap-3">
        {/* Operation Panel - Prominent current step display */}
        <OperationPanel
          currentStep={currentStep}
          stepIndex={currentStepIndex}
          totalSteps={steps.length}
          status={status}
          className="flex-1"
        />

        {/* Execution Timeline - Compact step overview */}
        {steps.length > 0 && (
          <ExecutionTimeline
            steps={steps}
            currentIndex={currentStepIndex}
            className="w-64 shrink-0"
          />
        )}
      </div>

      {/* Main Visualization Area */}
      <div className="flex-1 overflow-auto min-h-0">
        {/* Empty State */}
        {!primaryGrid && !secondaryGrid && (
          <div className="h-full flex items-center justify-center">
            <div
              className="
                text-center p-8
                border-2
                border-t-terminal-gray-dim border-l-terminal-gray-dim
                border-b-terminal-white border-r-terminal-white
                bg-terminal-blue
              "
            >
              <div className="text-6xl mb-4 text-terminal-gray-dim font-mono">{'{ }'}</div>
              <p className="text-terminal-white font-mono text-sm mb-2">
                No data to visualize
              </p>
              <p className="text-terminal-gray-dim font-mono text-xs">
                Write a SQL query and press RUN to see the execution
              </p>
              <div className="mt-4 pt-4 border-t border-terminal-gray/30">
                <p className="text-terminal-success font-mono text-xs">
                  Try: SELECT * FROM users WHERE age {'>'} 30
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Join Visualization */}
        {isJoinStep && joinStep && (
          <JoinProcessor
            joinClause={joinStep.parsed as JoinClause}
            onComplete={() => {
              // Animation complete callback
            }}
          />
        )}

        {/* Regular Grid Display */}
        {!isJoinStep && (primaryGrid || secondaryGrid || joinedGrid) && (
          <div className="flex gap-4 h-full">
            {/* Show joined grid if available, otherwise show separate grids */}
            {joinedGrid ? (
              <div className="flex-1">
                <DataGrid gridType="joined" />
              </div>
            ) : (
              <>
                {primaryGrid && (
                  <div className="flex-1">
                    <DataGrid gridType="primary" />
                  </div>
                )}
                {secondaryGrid && (
                  <div className="flex-1">
                    <DataGrid gridType="secondary" />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
