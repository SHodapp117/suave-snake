import { memo } from 'react';
import { motion } from 'framer-motion';
import type { DataRow } from '@/types/data.types';
import { cubeSpawnVariants, cubeVaporizeVariants } from '../animations/variants/cubeVariants';
import { NEON_COLORS } from '@/constants/colors';

interface DataCubeProps {
  row: DataRow;
  index: number;
  isVisible: boolean;
  highlightedColumns: Set<string>;
  color: 'green' | 'blue' | 'merged';
  size?: number;
  onClick?: () => void;
}

export const DataCube = memo(function DataCube({
  row,
  index,
  isVisible,
  highlightedColumns,
  color,
  size = 40,
  onClick,
}: DataCubeProps) {
  const colorMap = {
    green: NEON_COLORS.phosphorGreen,
    blue: NEON_COLORS.electricBlue,
    merged: NEON_COLORS.pink,
  };

  const cubeColor = colorMap[color];
  const hasHighlight = highlightedColumns.size > 0;

  // Get primary display value
  const displayValue = Object.entries(row)
    .filter(([key]) => !key.startsWith('_'))
    .slice(0, 1)
    .map(([, val]) => String(val).substring(0, 8))[0] || row._id;

  if (!isVisible) {
    return (
      <motion.div
        key={row._id}
        variants={cubeVaporizeVariants}
        initial="visible"
        animate="vaporizing"
        className="relative"
        style={{ width: size, height: size }}
      >
        <div
          className="absolute inset-0 rounded"
          style={{
            background: `linear-gradient(135deg, ${cubeColor}40, ${cubeColor}20)`,
            border: `1px solid ${cubeColor}`,
            boxShadow: `0 0 10px ${cubeColor}60`,
          }}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      key={row._id}
      variants={cubeSpawnVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover={{ scale: 1.1, zIndex: 10 }}
      className="relative cursor-pointer group"
      style={{ width: size, height: size }}
      onClick={onClick}
      custom={index}
    >
      {/* Main cube face */}
      <div
        className="absolute inset-0 rounded transition-all duration-200"
        style={{
          background: `linear-gradient(135deg, ${cubeColor}60, ${cubeColor}30)`,
          border: `1px solid ${cubeColor}`,
          boxShadow: hasHighlight
            ? `0 0 15px ${cubeColor}, 0 0 30px ${cubeColor}60`
            : `0 0 5px ${cubeColor}40`,
        }}
      />

      {/* Inner glow */}
      <div
        className="absolute inset-1 rounded opacity-50"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${cubeColor}40, transparent)`,
        }}
      />

      {/* Data label */}
      <div
        className="absolute inset-0 flex items-center justify-center text-[8px] font-mono truncate px-1"
        style={{ color: cubeColor }}
      >
        {displayValue}
      </div>

      {/* Hover tooltip */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
        <div
          className="bg-terminal-blue-dark border-2 border-terminal-gray p-2 text-xs font-mono whitespace-nowrap"
          style={{ color: cubeColor }}
        >
          {Object.entries(row)
            .filter(([key]) => !key.startsWith('_'))
            .slice(0, 4)
            .map(([key, val]) => (
              <div key={key}>
                <span className="text-terminal-gray">{key}:</span> {String(val)}
              </div>
            ))}
        </div>
      </div>
    </motion.div>
  );
});
