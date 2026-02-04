import { useEffect, useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DataGrid } from './DataGrid';
import { useAppStore } from '@/store';
import type { JoinClause } from '@/types/sql.types';
import { ANIMATION_DURATIONS } from '@/constants/animations';

type JoinPhase = 'separate' | 'approaching' | 'merging' | 'merged';

interface JoinProcessorProps {
  joinClause: JoinClause;
  onComplete?: () => void;
}

export const JoinProcessor = memo(function JoinProcessor({
  joinClause,
  onComplete,
}: JoinProcessorProps) {
  const [phase, setPhase] = useState<JoinPhase>('separate');
  const performJoin = useAppStore((state) => state.performJoin);
  const primaryGrid = useAppStore((state) => state.primaryGrid);
  const secondaryGrid = useAppStore((state) => state.secondaryGrid);
  const joinedGrid = useAppStore((state) => state.joinedGrid);

  useEffect(() => {
    // Reset on new join
    setPhase('separate');

    const timers: ReturnType<typeof setTimeout>[] = [];

    // Phase 1: Show separate grids
    timers.push(
      setTimeout(() => setPhase('approaching'), 500)
    );

    // Phase 2: Grids approach each other
    timers.push(
      setTimeout(() => setPhase('merging'), 1200)
    );

    // Phase 3: Execute join logic and merge visually
    timers.push(
      setTimeout(() => {
        performJoin(
          joinClause.joinType,
          joinClause.condition.leftColumn,
          joinClause.condition.rightColumn
        );
        setPhase('merged');
      }, 1800)
    );

    // Phase 4: Complete
    timers.push(
      setTimeout(() => {
        onComplete?.();
      }, ANIMATION_DURATIONS['grid-merge'])
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [joinClause, performJoin, onComplete]);

  const getGridOffset = (side: 'left' | 'right'): number => {
    switch (phase) {
      case 'separate':
        return side === 'left' ? -50 : 50;
      case 'approaching':
        return side === 'left' ? -20 : 20;
      case 'merging':
        return 0;
      case 'merged':
        return 0;
      default:
        return 0;
    }
  };

  return (
    <div className="join-processor h-full flex flex-col">
      {/* Join Info Header */}
      <div
        className="
          mb-4 p-3 border-2
          border-t-terminal-gray-dim border-l-terminal-gray-dim
          border-b-terminal-white border-r-terminal-white
          bg-terminal-blue
        "
      >
        <div className="flex items-center gap-2 text-sm font-mono">
          <span className="text-terminal-success">{joinClause.joinType}</span>
          <span className="text-terminal-gray">JOIN</span>
          <span className="text-terminal-highlight">{joinClause.table}</span>
          <span className="text-terminal-gray">ON</span>
          <span className="text-terminal-success">
            {joinClause.condition.leftColumn}
          </span>
          <span className="text-terminal-gray">=</span>
          <span className="text-terminal-highlight">
            {joinClause.condition.rightColumn}
          </span>
        </div>
        <div className="mt-2 text-xs text-terminal-gray">
          Phase: <span className="text-terminal-warning">{phase.toUpperCase()}</span>
        </div>
      </div>

      {/* Grids Container */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {phase !== 'merged' ? (
            <div className="flex h-full gap-4 items-start justify-center">
              {/* Primary Grid (Green) */}
              {primaryGrid && (
                <motion.div
                  className="flex-1 max-w-[45%]"
                  animate={{
                    x: getGridOffset('left'),
                    opacity: phase === 'merging' ? 0.7 : 1,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                >
                  <DataGrid gridType="primary" />
                </motion.div>
              )}

              {/* Join Indicator */}
              <motion.div
                className="flex items-center justify-center self-center"
                animate={{
                  scale: phase === 'merging' ? 1.5 : 1,
                  opacity: phase === 'merging' ? 1 : 0.5,
                }}
              >
                <div className="text-4xl font-mono text-terminal-white">
                  {phase === 'merging' ? '<=>' : '<->'}
                </div>
              </motion.div>

              {/* Secondary Grid (Blue) */}
              {secondaryGrid && (
                <motion.div
                  className="flex-1 max-w-[45%]"
                  animate={{
                    x: getGridOffset('right'),
                    opacity: phase === 'merging' ? 0.7 : 1,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                >
                  <DataGrid gridType="secondary" />
                </motion.div>
              )}
            </div>
          ) : (
            <motion.div
              key="joined"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              {joinedGrid && <DataGrid gridType="joined" />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
