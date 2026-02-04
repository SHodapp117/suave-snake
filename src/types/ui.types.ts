import type { ExecutionStepType } from './sql.types';

// Extended categories for all SQL block types including advanced features
export type BlockCategory =
  | ExecutionStepType
  | 'SELECT'
  | 'FROM'
  | 'JOIN'
  | 'WHERE'
  | 'GROUP_BY'
  | 'HAVING'
  | 'ORDER_BY'
  | 'WINDOW'
  | 'CTE'
  | 'CASE'
  | 'SET'
  | 'SUBQUERY';

export interface DraggableBlockData {
  id: string;
  type: 'keyword' | 'table' | 'column' | 'operator' | 'function' | 'value';
  category: BlockCategory;
  displayText: string;
  keyword?: string;
  tableName?: string;
  columnName?: string;
  operator?: string;
  functionName?: string;
  placeholder?: string;
}

export interface BlockCategoryConfig {
  id: string;
  name: string;
  color: string;
  icon: string;
  blocks: DraggableBlockData[];
}

export interface SplitPaneConfig {
  minSize: number;
  maxSize: number;
  defaultSize: number;
  direction: 'horizontal' | 'vertical';
}

export interface EditorConfig {
  fontSize: number;
  lineHeight: number;
  fontFamily: 'VT323' | 'JetBrains Mono';
  showLineNumbers: boolean;
  highlightActiveLine: boolean;
}

export interface VisualizerConfig {
  cubeSize: number;
  gridGap: number;
  perspectiveDepth: number;
  showGridLines: boolean;
}

export interface CursorPosition {
  line: number;
  column: number;
}
