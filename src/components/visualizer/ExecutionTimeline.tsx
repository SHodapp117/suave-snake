import { memo } from 'react';
import { motion } from 'framer-motion';
import type { ExecutionStep } from '@/types/sql.types';
import { getStepColor } from '@/utils/operationDescriptions';

interface ExecutionTimelineProps {
  steps: ExecutionStep[];
  currentIndex: number;
  className?: string;
}

export const ExecutionTimeline = memo(function ExecutionTimeline({
  steps,
  currentIndex,
  className = '',
}: ExecutionTimelineProps) {
  return (
    <div
      className={`
        border-2
        border-t-terminal-gray-dim border-l-terminal-gray-dim
        border-b-terminal-white border-r-terminal-white
        bg-terminal-blue flex flex-col
        ${className}
      `}
    >
      {/* Header */}
      <div className="px-3 py-1.5 bg-terminal-blue-dark border-b border-terminal-gray">
        <span className="text-terminal-white font-mono text-xs font-bold tracking-wider">
          STEPS
        </span>
      </div>

      {/* Vertical step list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {steps.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = step.status === 'completed';
          const isPending = step.status === 'pending';
          const colors = getStepColor(step.type);

          return (
            <motion.div
              key={step.id}
              className={`
                relative flex items-center gap-2 px-2 py-1.5 text-xs font-mono
                rounded-sm transition-colors duration-200
                ${isActive ? `${colors.bg} border ${colors.border}` : ''}
                ${isCompleted && !isActive ? 'bg-terminal-success/5' : ''}
                ${isPending ? 'opacity-50' : ''}
              `}
              animate={{
                x: isActive ? 4 : 0,
              }}
              transition={{ duration: 0.2 }}
            >
              {/* Step number indicator */}
              <div
                className={`
                  w-5 h-5 flex items-center justify-center rounded-sm text-[10px] font-bold
                  ${isCompleted
                    ? 'bg-terminal-success/20 text-terminal-success border border-terminal-success/50'
                    : isActive
                    ? `${colors.bg} ${colors.text} border ${colors.border}`
                    : 'bg-terminal-blue-dark text-terminal-gray border border-terminal-gray/50'
                  }
                `}
              >
                {isCompleted ? (
                  <span>OK</span>
                ) : (
                  step.order
                )}
              </div>

              {/* Step name */}
              <span
                className={`
                  flex-1 truncate
                  ${isActive ? colors.text : ''}
                  ${isCompleted ? 'text-terminal-success' : ''}
                  ${isPending ? 'text-terminal-gray' : ''}
                `}
              >
                {step.type.replace('_', ' ')}
              </span>

              {/* Active arrow indicator */}
              {isActive && (
                <motion.span
                  className={colors.text}
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  {'<'}
                </motion.span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
});
