import { memo } from 'react';
import { motion } from 'framer-motion';
import type { DraggableBlockData } from '@/types/ui.types';
import { useAppStore } from '@/store';

interface DraggableBlockProps {
  block: DraggableBlockData;
  color?: 'white' | 'highlight' | 'success';
}

export const DraggableBlock = memo(function DraggableBlock({
  block,
  color = 'white',
}: DraggableBlockProps) {
  const rawSQL = useAppStore((state) => state.rawSQL);
  const setRawSQL = useAppStore((state) => state.setRawSQL);
  const startDrag = useAppStore((state) => state.startDrag);
  const endDrag = useAppStore((state) => state.endDrag);

  const colorClasses = {
    white: 'bg-terminal-gray text-terminal-blue-dark hover:bg-terminal-white',
    highlight: 'bg-terminal-highlight/20 text-terminal-highlight border-terminal-highlight hover:bg-terminal-highlight hover:text-terminal-blue-dark',
    success: 'bg-terminal-success/20 text-terminal-success border-terminal-success hover:bg-terminal-success hover:text-terminal-blue-dark',
  };

  const handleClick = () => {
    // Generate SQL snippet from block
    let snippet = '';
    switch (block.type) {
      case 'keyword':
        snippet = block.keyword ? `${block.keyword} ` : '';
        break;
      case 'table':
        snippet = block.tableName || '';
        break;
      case 'column':
        snippet = block.columnName || '';
        break;
      case 'operator':
        snippet = block.operator ? ` ${block.operator} ` : '';
        break;
      case 'function':
        snippet = block.functionName
          ? `${block.functionName}(${block.placeholder || ''})`
          : '';
        break;
      default:
        snippet = block.displayText;
    }

    // Append to existing SQL
    const newSQL = rawSQL + snippet;
    setRawSQL(newSQL);
  };

  const handleDragStart = () => {
    startDrag(block);
  };

  const handleDragEnd = () => {
    endDrag();
  };

  return (
    <motion.button
      className={`
        px-2 py-1 border
        border-t-terminal-white border-l-terminal-white
        border-b-terminal-gray-dim border-r-terminal-gray-dim
        font-mono text-xs cursor-pointer
        transition-colors duration-100
        ${colorClasses[color]}
      `}
      onClick={handleClick}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {block.displayText}
    </motion.button>
  );
});
