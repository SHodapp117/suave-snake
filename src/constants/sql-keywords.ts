export const SQL_KEYWORDS = {
  clauses: [
    'WITH', 'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN',
    'INNER JOIN', 'FULL JOIN', 'CROSS JOIN', 'GROUP BY', 'HAVING',
    'ORDER BY', 'LIMIT', 'OFFSET', 'UNION', 'INTERSECT', 'EXCEPT'
  ],
  operators: [
    'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'IS NULL', 'IS NOT NULL',
    '=', '<>', '<', '>', '<=', '>='
  ],
  functions: [
    'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'DISTINCT',
    'COALESCE', 'NULLIF', 'CAST', 'CONVERT'
  ],
  windowFunctions: [
    'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE',
    'LAG', 'LEAD', 'FIRST_VALUE', 'LAST_VALUE',
    'PERCENT_RANK', 'CUME_DIST', 'NTH_VALUE'
  ],
  windowClauses: ['OVER', 'PARTITION BY', 'ROWS', 'RANGE', 'UNBOUNDED', 'PRECEDING', 'FOLLOWING', 'CURRENT ROW'],
  caseKeywords: ['CASE', 'WHEN', 'THEN', 'ELSE', 'END'],
  modifiers: ['ASC', 'DESC', 'AS', 'ON', 'USING', 'RECURSIVE'],
} as const;

export const EXECUTION_ORDER = [
  'CTE',
  'FROM',
  'JOIN',
  'WHERE',
  'GROUP_BY',
  'HAVING',
  'WINDOW',
  'SELECT',
  'DISTINCT',
  'ORDER_BY',
  'LIMIT',
] as const;

export const STEP_DESCRIPTIONS: Record<string, string> = {
  CTE: 'Building Common Table Expression...',
  FROM: 'Loading table data...',
  JOIN: 'Joining tables...',
  WHERE: 'Filtering rows based on conditions...',
  GROUP_BY: 'Grouping rows by specified columns...',
  HAVING: 'Filtering groups based on aggregate conditions...',
  WINDOW: 'Computing window functions...',
  SELECT: 'Selecting and projecting columns...',
  DISTINCT: 'Removing duplicate rows...',
  ORDER_BY: 'Sorting results...',
  LIMIT: 'Limiting result set size...',
};

// Descriptions for window functions (for tooltips/help)
export const WINDOW_FUNCTION_DESCRIPTIONS: Record<string, string> = {
  ROW_NUMBER: 'Assigns a unique sequential number to each row within a partition',
  RANK: 'Assigns a rank with gaps for ties (1, 2, 2, 4)',
  DENSE_RANK: 'Assigns a rank without gaps for ties (1, 2, 2, 3)',
  NTILE: 'Divides rows into n buckets and assigns bucket number',
  LAG: 'Accesses data from a previous row in the same result set',
  LEAD: 'Accesses data from a subsequent row in the same result set',
  FIRST_VALUE: 'Returns the first value in the window frame',
  LAST_VALUE: 'Returns the last value in the window frame',
  SUM: 'Running or partitioned sum',
  AVG: 'Running or partitioned average',
  COUNT: 'Running or partitioned count',
  MIN: 'Running or partitioned minimum',
  MAX: 'Running or partitioned maximum',
};
