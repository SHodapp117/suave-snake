import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useAppStore } from '@/store';

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  minLeft?: number;
  maxLeft?: number;
}

export function SplitPane({
  left,
  right,
  minLeft = 20,
  maxLeft = 80,
}: SplitPaneProps) {
  const splitRatio = useAppStore((state) => state.splitRatio);
  const setSplitRatio = useAppStore((state) => state.setSplitRatio);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const newRatio = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.max(minLeft, Math.min(maxLeft, newRatio)));
    },
    [isDragging, setSplitRatio, minLeft, maxLeft]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex h-full w-full bg-terminal-blue"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        className="h-full overflow-hidden"
        style={{ width: `${splitRatio}%` }}
      >
        {left}
      </div>

      <div
        className={`
          w-2 cursor-col-resize bg-terminal-gray flex-shrink-0
          border-l border-r
          ${isDragging
            ? 'border-l-terminal-gray-dim border-r-terminal-white bg-terminal-gray'
            : 'border-l-terminal-white border-r-terminal-gray-dim hover:bg-terminal-white'
          }
        `}
        onMouseDown={handleMouseDown}
      />

      <div
        className="h-full overflow-hidden flex-1"
        style={{ width: `${100 - splitRatio}%` }}
      >
        {right}
      </div>
    </div>
  );
}
