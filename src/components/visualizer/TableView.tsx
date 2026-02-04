import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DataRow } from '@/types/data.types';

interface TableViewProps {
  tableName: string;
  rows: DataRow[];
  visibleRows: Set<string>;
  highlightedRowId?: string | null;
  highlightedColumns?: Set<string>;
  color?: 'primary' | 'secondary' | 'joined';
  className?: string;
}

export const TableView = memo(function TableView({
  tableName,
  rows,
  visibleRows,
  highlightedRowId,
  highlightedColumns,
  color = 'primary',
  className = '',
}: TableViewProps) {
  // Get column headers from first row
  const columns = rows.length > 0
    ? Object.keys(rows[0]).filter(key => !key.startsWith('_'))
    : [];

  const colorClasses = {
    primary: {
      header: 'bg-terminal-success/20 text-terminal-success',
      border: 'border-terminal-success',
      highlight: 'bg-terminal-success/30 border-terminal-success',
      glow: 'shadow-[0_0_15px_rgba(0,255,65,0.4)]',
    },
    secondary: {
      header: 'bg-terminal-highlight/20 text-terminal-highlight',
      border: 'border-terminal-highlight',
      highlight: 'bg-terminal-highlight/30 border-terminal-highlight',
      glow: 'shadow-[0_0_15px_rgba(255,0,128,0.4)]',
    },
    joined: {
      header: 'bg-terminal-accent/20 text-terminal-accent',
      border: 'border-terminal-accent',
      highlight: 'bg-terminal-accent/30 border-terminal-accent',
      glow: 'shadow-[0_0_15px_rgba(0,229,255,0.4)]',
    },
  };

  const colors = colorClasses[color];
  const visibleRowCount = Array.from(visibleRows).filter(id => rows.some(r => r._id === id)).length;

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Table Header */}
      <div
        className={`
          flex items-center justify-between mb-2 px-3 py-2
          border-2
          border-t-terminal-white border-l-terminal-white
          border-b-terminal-gray-dim border-r-terminal-gray-dim
          ${colors.header}
        `}
      >
        <span className="font-mono text-sm font-bold">
          {tableName.toUpperCase()}
        </span>
        <div className="flex items-center gap-3">
          {/* Row count with visual indicator */}
          <span className="text-xs font-mono flex items-center gap-1.5">
            <span className="text-terminal-white">{visibleRowCount}</span>
            <span className="text-terminal-gray">/</span>
            <span className="text-terminal-gray">{rows.length}</span>
            <span className="text-terminal-gray-dim">rows</span>
          </span>
        </div>
      </div>

      {/* Table Container */}
      <div
        className="
          flex-1 overflow-auto
          border-2
          border-t-terminal-gray-dim border-l-terminal-gray-dim
          border-b-terminal-white border-r-terminal-white
          bg-terminal-blue-dark
        "
      >
        <table className="w-full border-collapse font-mono text-xs">
          {/* Column Headers */}
          <thead className="sticky top-0 z-10">
            <tr className={colors.header}>
              {/* Row indicator column */}
              <th className="w-8 px-2 py-2 text-center border-b border-r border-terminal-gray/50">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col}
                  className={`
                    px-3 py-2 text-left border-b border-r border-terminal-gray/50
                    transition-colors duration-200
                    ${highlightedColumns?.has(col)
                      ? 'bg-terminal-warning/30 text-terminal-warning'
                      : ''
                    }
                  `}
                >
                  {col}
                  {highlightedColumns?.has(col) && (
                    <span className="ml-1 text-terminal-warning animate-pulse">*</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          {/* Data Rows */}
          <tbody>
            <AnimatePresence mode="popLayout">
              {rows.map((row, rowIndex) => {
                const isVisible = visibleRows.has(row._id);
                const isHighlighted = highlightedRowId === row._id;

                if (!isVisible) {
                  return (
                    <motion.tr
                      key={row._id}
                      initial={{ opacity: 1, height: 'auto' }}
                      animate={{
                        opacity: 0.3,
                        height: 0,
                        backgroundColor: 'rgba(255, 0, 0, 0.1)',
                      }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4 }}
                      className="overflow-hidden"
                    >
                      <td className="px-2 py-2 text-center border-b border-r border-terminal-gray/30 text-terminal-gray-dim">
                        {rowIndex + 1}
                      </td>
                      {columns.map((col) => (
                        <td
                          key={col}
                          className="px-3 py-2 border-b border-r border-terminal-gray/30 text-terminal-gray-dim line-through"
                        >
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </motion.tr>
                  );
                }

                return (
                  <motion.tr
                    key={row._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      backgroundColor: isHighlighted
                        ? 'rgba(255, 255, 255, 0.1)'
                        : 'transparent',
                    }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`
                      relative text-terminal-white
                      ${isHighlighted ? `z-20 ${colors.glow}` : ''}
                    `}
                  >
                    {/* Row number with highlight indicator */}
                    <td
                      className={`
                        px-2 py-2 text-center border-b border-r font-bold
                        transition-all duration-200
                        ${isHighlighted
                          ? `${colors.highlight} border-2 ${colors.border}`
                          : 'border-terminal-gray/30 text-terminal-gray'
                        }
                      `}
                    >
                      {isHighlighted ? (
                        <motion.span
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="inline-block"
                        >
                          {'>'}
                        </motion.span>
                      ) : (
                        rowIndex + 1
                      )}
                    </td>

                    {columns.map((col) => (
                      <td
                        key={col}
                        className={`
                          px-3 py-2 border-b border-r transition-all duration-200
                          ${isHighlighted
                            ? `${colors.highlight} border-${color === 'primary' ? 'terminal-success' : color === 'secondary' ? 'terminal-highlight' : 'terminal-accent'}/50`
                            : 'border-terminal-gray/30'
                          }
                          ${highlightedColumns?.has(col)
                            ? 'bg-terminal-warning/20 text-terminal-warning font-bold'
                            : ''
                          }
                        `}
                      >
                        {String(row[col] ?? '')}
                      </td>
                    ))}

                    {/* Scanning indicator for highlighted row */}
                    {isHighlighted && (
                      <motion.td
                        className="absolute inset-0 pointer-events-none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <motion.div
                          className={`
                            absolute inset-y-0 w-1 ${colors.header.split(' ')[0]}
                          `}
                          initial={{ left: 0 }}
                          animate={{ left: '100%' }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </motion.td>
                    )}
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>

        {/* Empty state */}
        {rows.length === 0 && (
          <div className="flex items-center justify-center h-32 text-terminal-gray font-mono">
            No data loaded
          </div>
        )}
      </div>
    </div>
  );
});
