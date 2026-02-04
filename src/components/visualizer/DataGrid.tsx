import { memo } from 'react';
import { TableView } from './TableView';
import { useAppStore } from '@/store';

interface DataGridProps {
  gridType: 'primary' | 'secondary' | 'joined';
  className?: string;
}

export const DataGrid = memo(function DataGrid({
  gridType,
  className = '',
}: DataGridProps) {
  const gridData = useAppStore((state) => {
    switch (gridType) {
      case 'primary':
        return state.primaryGrid;
      case 'secondary':
        return state.secondaryGrid;
      case 'joined':
        return state.joinedGrid;
    }
  });

  const highlightedRowId = useAppStore((state) => state.highlightedRowId);

  if (!gridData) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <span className="text-terminal-gray font-mono text-sm">
          No data loaded
        </span>
      </div>
    );
  }

  const { rows, visibleRows, highlightedColumns } = gridData as {
    rows: any[];
    visibleRows: Set<string>;
    highlightedColumns?: Set<string>;
  };

  const tableName = 'tableName' in gridData ? gridData.tableName : 'JOINED';

  const colorMap = {
    primary: 'primary' as const,
    secondary: 'secondary' as const,
    joined: 'joined' as const,
  };

  return (
    <TableView
      tableName={tableName}
      rows={rows}
      visibleRows={visibleRows}
      highlightedRowId={highlightedRowId}
      highlightedColumns={highlightedColumns}
      color={colorMap[gridType]}
      className={className}
    />
  );
});
