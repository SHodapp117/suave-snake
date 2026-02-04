import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ExecutionStep } from '@/types/sql.types';
import type { ExecutionStatus } from '@/store/executionStore';
import { getOperationDescription, getStepColor } from '@/utils/operationDescriptions';

interface OperationPanelProps {
  currentStep: ExecutionStep | null;
  stepIndex: number;
  totalSteps: number;
  status: ExecutionStatus;
  className?: string;
}

export const OperationPanel = memo(function OperationPanel({
  currentStep,
  stepIndex,
  totalSteps,
  status,
  className = '',
}: OperationPanelProps) {
  const isIdle = status === 'idle';
  const isCompleted = status === 'completed';
  const isRunning = status === 'running' || status === 'paused';

  const stepInfo = currentStep ? getOperationDescription(currentStep) : null;
  const colors = currentStep ? getStepColor(currentStep.type) : null;

  return (
    <div
      className={`
        border-2
        border-t-terminal-gray-dim border-l-terminal-gray-dim
        border-b-terminal-white border-r-terminal-white
        bg-terminal-blue
        ${className}
      `}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-terminal-blue-dark border-b border-terminal-gray">
        <span className="text-terminal-white font-mono text-xs font-bold tracking-wider">
          CURRENT OPERATION
        </span>
        <div className="flex items-center gap-2">
          {/* Status indicator */}
          <div className="flex items-center gap-1.5">
            <div
              className={`w-2 h-2 rounded-full ${
                isRunning
                  ? 'bg-terminal-warning animate-pulse'
                  : isCompleted
                  ? 'bg-terminal-success'
                  : 'bg-terminal-gray'
              }`}
            />
            <span className="text-xs font-mono text-terminal-gray">
              {status.toUpperCase()}
            </span>
          </div>
          {/* Step counter */}
          {totalSteps > 0 && (
            <span className="text-xs font-mono text-terminal-gray">
              [{stepIndex + 1}/{totalSteps}]
            </span>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="p-4 min-h-[100px]">
        <AnimatePresence mode="wait">
          {isIdle && !currentStep && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center h-[68px]"
            >
              <div className="text-center">
                <div className="text-2xl mb-1">{'>'}_</div>
                <p className="text-terminal-gray font-mono text-sm">
                  Ready to execute query
                </p>
              </div>
            </motion.div>
          )}

          {isCompleted && !isRunning && (
            <motion.div
              key="completed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center h-[68px]"
            >
              <div className="text-center">
                <div className="text-3xl text-terminal-success mb-1">DONE</div>
                <p className="text-terminal-success font-mono text-sm">
                  Query execution complete
                </p>
              </div>
            </motion.div>
          )}

          {currentStep && stepInfo && colors && isRunning && (
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Operation type badge */}
              <div className="flex items-center gap-3 mb-3">
                <motion.div
                  className={`
                    px-4 py-2 rounded-sm border-2 ${colors.border} ${colors.bg} ${colors.glow}
                  `}
                  animate={{
                    boxShadow: [
                      '0 0 10px rgba(255,255,255,0.1)',
                      '0 0 20px rgba(255,255,255,0.2)',
                      '0 0 10px rgba(255,255,255,0.1)',
                    ],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <span className={`font-mono text-lg font-bold ${colors.text}`}>
                    {currentStep.type.replace('_', ' ')}
                  </span>
                </motion.div>

                {/* Animated processing indicator */}
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full ${colors.bg} ${colors.border} border`}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Action description */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{stepInfo.icon}</span>
                  <span className="font-mono text-terminal-white font-bold">
                    {stepInfo.action}
                  </span>
                </div>
                <p className="font-mono text-sm text-terminal-gray pl-7">
                  {stepInfo.details}
                </p>
              </div>

              {/* SQL clause preview */}
              <div className="mt-3 pl-7">
                <code
                  className={`
                    font-mono text-xs px-2 py-1 rounded-sm
                    bg-black/30 border border-terminal-gray/30
                    ${colors.text}
                  `}
                >
                  {currentStep.clause.length > 60
                    ? currentStep.clause.substring(0, 60) + '...'
                    : currentStep.clause}
                </code>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      {totalSteps > 0 && (
        <div className="px-4 pb-3">
          <div className="h-1.5 bg-terminal-blue-dark rounded-sm overflow-hidden border border-terminal-gray/30">
            <motion.div
              className="h-full bg-gradient-to-r from-terminal-success via-terminal-accent to-terminal-highlight"
              initial={{ width: 0 }}
              animate={{
                width: isCompleted
                  ? '100%'
                  : `${((stepIndex + 1) / totalSteps) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}
    </div>
  );
});
