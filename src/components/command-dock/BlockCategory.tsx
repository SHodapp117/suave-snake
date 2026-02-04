import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DraggableBlock } from './DraggableBlock';
import type { DraggableBlockData } from '@/types/ui.types';

interface BlockCategoryProps {
  name: string;
  blocks: DraggableBlockData[];
  color?: 'white' | 'highlight' | 'success';
  defaultOpen?: boolean;
}

export const BlockCategory = memo(function BlockCategory({
  name,
  blocks,
  color = 'white',
  defaultOpen = true,
}: BlockCategoryProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const colorClasses = {
    white: 'text-terminal-white border-terminal-gray',
    highlight: 'text-terminal-highlight border-terminal-highlight/50',
    success: 'text-terminal-success border-terminal-success/50',
  };

  return (
    <div className={`border-b ${colorClasses[color]} last:border-b-0`}>
      <button
        className={`
          w-full px-3 py-2 flex items-center justify-between
          ${colorClasses[color]} hover:bg-terminal-blue-light
          transition-colors font-mono text-sm
        `}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{name}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          ▼
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-2 flex flex-wrap gap-2 bg-terminal-blue">
              {blocks.map((block) => (
                <DraggableBlock key={block.id} block={block} color={color} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
