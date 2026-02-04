export type ExecutionStepType =
  | 'CTE'
  | 'FROM'
  | 'JOIN'
  | 'WHERE'
  | 'GROUP_BY'
  | 'HAVING'
  | 'WINDOW'
  | 'SELECT'
  | 'DISTINCT'
  | 'ORDER_BY'
  | 'LIMIT';

export type AnimationType =
  | 'grid-spawn'
  | 'grid-merge'
  | 'cube-vaporize'
  | 'cube-cluster'
  | 'column-highlight'
  | 'cube-reorder'
  | 'cube-truncate'
  | 'row-number'
  | 'window-scan';

export interface ExecutionStep {
  id: string;
  type: ExecutionStepType;
  order: number;
  clause: string;
  parsed: ParsedClause;
  status: 'pending' | 'executing' | 'completed';
  animationType: AnimationType;
}

export type ParsedClause =
  | CTEClause
  | FromClause
  | JoinClause
  | WhereClause
  | GroupByClause
  | HavingClause
  | WindowClause
  | SelectClause
  | OrderByClause
  | LimitClause;

// CTE (Common Table Expression) - WITH clause
export interface CTEClause {
  type: 'CTE';
  name: string;
  columns?: string[];
  query: string; // The inner SELECT statement
}

export interface FromClause {
  type: 'FROM';
  table: string;
  alias?: string;
}

export interface JoinClause {
  type: 'JOIN';
  joinType: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL' | 'CROSS';
  table: string;
  alias?: string;
  condition: {
    leftColumn: string;
    operator: '=' | '<' | '>' | '<=' | '>=' | '<>';
    rightColumn: string;
  };
}

export interface WhereClause {
  type: 'WHERE';
  conditions: WhereCondition[];
  logicalOperator: 'AND' | 'OR';
}

export interface WhereCondition {
  column: string;
  operator: '=' | '<' | '>' | '<=' | '>=' | '<>' | 'LIKE' | 'IN' | 'BETWEEN' | 'IS NULL' | 'IS NOT NULL';
  value: string | number | boolean | null | Array<string | number>;
}

export interface GroupByClause {
  type: 'GROUP_BY';
  columns: string[];
}

export interface HavingClause {
  type: 'HAVING';
  conditions: HavingCondition[];
  logicalOperator: 'AND' | 'OR';
}

export interface HavingCondition {
  aggregateFunction: 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
  column: string;
  operator: '=' | '<' | '>' | '<=' | '>=' | '<>';
  value: number;
}

// Window Functions
export type WindowFunctionType =
  | 'ROW_NUMBER'
  | 'RANK'
  | 'DENSE_RANK'
  | 'NTILE'
  | 'LAG'
  | 'LEAD'
  | 'FIRST_VALUE'
  | 'LAST_VALUE'
  | 'SUM'
  | 'AVG'
  | 'COUNT'
  | 'MIN'
  | 'MAX';

export interface WindowClause {
  type: 'WINDOW';
  functions: WindowFunction[];
}

export interface WindowFunction {
  functionType: WindowFunctionType;
  column?: string; // For aggregate window functions like SUM(amount)
  alias: string;
  partitionBy?: string[];
  orderBy?: Array<{
    column: string;
    direction: 'ASC' | 'DESC';
  }>;
  frameClause?: {
    type: 'ROWS' | 'RANGE';
    start: 'UNBOUNDED PRECEDING' | 'CURRENT ROW' | number;
    end?: 'UNBOUNDED FOLLOWING' | 'CURRENT ROW' | number;
  };
  offset?: number; // For LAG/LEAD
  defaultValue?: string | number | null; // For LAG/LEAD
}

// CASE WHEN expression
export interface CaseExpression {
  type: 'CASE';
  conditions: Array<{
    when: WhereCondition;
    then: string | number;
  }>;
  else?: string | number;
  alias?: string;
}

export interface SelectClause {
  type: 'SELECT';
  columns: SelectColumn[];
  distinct: boolean;
}

export interface SelectColumn {
  expression: string;
  alias?: string;
  isAggregate: boolean;
  aggregateFunction?: 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
  isWindowFunction?: boolean;
  windowFunction?: WindowFunction;
  isCaseExpression?: boolean;
  caseExpression?: CaseExpression;
}

export interface OrderByClause {
  type: 'ORDER_BY';
  columns: Array<{
    column: string;
    direction: 'ASC' | 'DESC';
  }>;
}

export interface LimitClause {
  type: 'LIMIT';
  count: number;
  offset?: number;
}

export interface ParseError {
  message: string;
  line?: number;
  column?: number;
}
