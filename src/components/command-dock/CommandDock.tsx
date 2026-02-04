import { memo } from 'react';
import { BlockCategory } from './BlockCategory';
import type { DraggableBlockData } from '@/types/ui.types';

const BLOCK_CATEGORIES = [
  {
    name: 'SELECT',
    color: 'white' as const,
    blocks: [
      { id: 'select-all', type: 'keyword', category: 'SELECT', displayText: 'SELECT *', keyword: 'SELECT *' },
      { id: 'select', type: 'keyword', category: 'SELECT', displayText: 'SELECT', keyword: 'SELECT' },
      { id: 'distinct', type: 'keyword', category: 'SELECT', displayText: 'DISTINCT', keyword: 'DISTINCT' },
      { id: 'as', type: 'keyword', category: 'SELECT', displayText: 'AS', keyword: 'AS' },
    ] as DraggableBlockData[],
  },
  {
    name: 'FROM / JOIN',
    color: 'highlight' as const,
    blocks: [
      { id: 'from', type: 'keyword', category: 'FROM', displayText: 'FROM', keyword: 'FROM' },
      { id: 'users-table', type: 'table', category: 'FROM', displayText: 'users', tableName: 'users' },
      { id: 'orders-table', type: 'table', category: 'FROM', displayText: 'orders', tableName: 'orders' },
      { id: 'inner-join', type: 'keyword', category: 'JOIN', displayText: 'INNER JOIN', keyword: 'INNER JOIN' },
      { id: 'left-join', type: 'keyword', category: 'JOIN', displayText: 'LEFT JOIN', keyword: 'LEFT JOIN' },
      { id: 'right-join', type: 'keyword', category: 'JOIN', displayText: 'RIGHT JOIN', keyword: 'RIGHT JOIN' },
      { id: 'on', type: 'keyword', category: 'JOIN', displayText: 'ON', keyword: 'ON' },
    ] as DraggableBlockData[],
  },
  {
    name: 'WHERE / HAVING',
    color: 'white' as const,
    blocks: [
      { id: 'where', type: 'keyword', category: 'WHERE', displayText: 'WHERE', keyword: 'WHERE' },
      { id: 'having', type: 'keyword', category: 'HAVING', displayText: 'HAVING', keyword: 'HAVING' },
      { id: 'and', type: 'operator', category: 'WHERE', displayText: 'AND', operator: 'AND' },
      { id: 'or', type: 'operator', category: 'WHERE', displayText: 'OR', operator: 'OR' },
      { id: 'eq', type: 'operator', category: 'WHERE', displayText: '=', operator: '=' },
      { id: 'neq', type: 'operator', category: 'WHERE', displayText: '<>', operator: '<>' },
      { id: 'gt', type: 'operator', category: 'WHERE', displayText: '>', operator: '>' },
      { id: 'lt', type: 'operator', category: 'WHERE', displayText: '<', operator: '<' },
      { id: 'like', type: 'operator', category: 'WHERE', displayText: 'LIKE', operator: 'LIKE' },
      { id: 'in', type: 'operator', category: 'WHERE', displayText: 'IN', operator: 'IN' },
      { id: 'between', type: 'operator', category: 'WHERE', displayText: 'BETWEEN', operator: 'BETWEEN' },
      { id: 'is-null', type: 'operator', category: 'WHERE', displayText: 'IS NULL', operator: 'IS NULL' },
    ] as DraggableBlockData[],
  },
  {
    name: 'GROUP BY / ORDER BY',
    color: 'highlight' as const,
    blocks: [
      { id: 'group-by', type: 'keyword', category: 'GROUP_BY', displayText: 'GROUP BY', keyword: 'GROUP BY' },
      { id: 'order-by', type: 'keyword', category: 'ORDER_BY', displayText: 'ORDER BY', keyword: 'ORDER BY' },
      { id: 'asc', type: 'keyword', category: 'ORDER_BY', displayText: 'ASC', keyword: 'ASC' },
      { id: 'desc', type: 'keyword', category: 'ORDER_BY', displayText: 'DESC', keyword: 'DESC' },
      { id: 'limit', type: 'keyword', category: 'ORDER_BY', displayText: 'LIMIT', keyword: 'LIMIT' },
      { id: 'offset', type: 'keyword', category: 'ORDER_BY', displayText: 'OFFSET', keyword: 'OFFSET' },
    ] as DraggableBlockData[],
  },
  {
    name: 'WINDOW FUNCTIONS',
    color: 'success' as const,
    blocks: [
      { id: 'row-number', type: 'function', category: 'WINDOW', displayText: 'ROW_NUMBER()', functionName: 'ROW_NUMBER', placeholder: '' },
      { id: 'rank', type: 'function', category: 'WINDOW', displayText: 'RANK()', functionName: 'RANK', placeholder: '' },
      { id: 'dense-rank', type: 'function', category: 'WINDOW', displayText: 'DENSE_RANK()', functionName: 'DENSE_RANK', placeholder: '' },
      { id: 'ntile', type: 'function', category: 'WINDOW', displayText: 'NTILE()', functionName: 'NTILE', placeholder: 'n' },
      { id: 'lag', type: 'function', category: 'WINDOW', displayText: 'LAG()', functionName: 'LAG', placeholder: 'column' },
      { id: 'lead', type: 'function', category: 'WINDOW', displayText: 'LEAD()', functionName: 'LEAD', placeholder: 'column' },
      { id: 'first-value', type: 'function', category: 'WINDOW', displayText: 'FIRST_VALUE()', functionName: 'FIRST_VALUE', placeholder: 'column' },
      { id: 'last-value', type: 'function', category: 'WINDOW', displayText: 'LAST_VALUE()', functionName: 'LAST_VALUE', placeholder: 'column' },
      { id: 'over', type: 'keyword', category: 'WINDOW', displayText: 'OVER', keyword: 'OVER' },
      { id: 'partition-by', type: 'keyword', category: 'WINDOW', displayText: 'PARTITION BY', keyword: 'PARTITION BY' },
    ] as DraggableBlockData[],
  },
  {
    name: 'AGGREGATE FUNCTIONS',
    color: 'success' as const,
    blocks: [
      { id: 'count', type: 'function', category: 'SELECT', displayText: 'COUNT()', functionName: 'COUNT', placeholder: '*' },
      { id: 'sum', type: 'function', category: 'SELECT', displayText: 'SUM()', functionName: 'SUM', placeholder: 'column' },
      { id: 'avg', type: 'function', category: 'SELECT', displayText: 'AVG()', functionName: 'AVG', placeholder: 'column' },
      { id: 'min', type: 'function', category: 'SELECT', displayText: 'MIN()', functionName: 'MIN', placeholder: 'column' },
      { id: 'max', type: 'function', category: 'SELECT', displayText: 'MAX()', functionName: 'MAX', placeholder: 'column' },
      { id: 'coalesce', type: 'function', category: 'SELECT', displayText: 'COALESCE()', functionName: 'COALESCE', placeholder: 'val1, val2' },
    ] as DraggableBlockData[],
  },
  {
    name: 'CTE / SUBQUERY',
    color: 'highlight' as const,
    blocks: [
      { id: 'with', type: 'keyword', category: 'CTE', displayText: 'WITH', keyword: 'WITH' },
      { id: 'recursive', type: 'keyword', category: 'CTE', displayText: 'RECURSIVE', keyword: 'RECURSIVE' },
      { id: 'cte-as', type: 'keyword', category: 'CTE', displayText: 'AS (', keyword: 'AS (' },
      { id: 'subquery-open', type: 'keyword', category: 'SUBQUERY', displayText: '(SELECT', keyword: '(SELECT' },
      { id: 'subquery-close', type: 'keyword', category: 'SUBQUERY', displayText: ')', keyword: ')' },
    ] as DraggableBlockData[],
  },
  {
    name: 'CASE / CONDITIONAL',
    color: 'white' as const,
    blocks: [
      { id: 'case', type: 'keyword', category: 'CASE', displayText: 'CASE', keyword: 'CASE' },
      { id: 'when', type: 'keyword', category: 'CASE', displayText: 'WHEN', keyword: 'WHEN' },
      { id: 'then', type: 'keyword', category: 'CASE', displayText: 'THEN', keyword: 'THEN' },
      { id: 'else', type: 'keyword', category: 'CASE', displayText: 'ELSE', keyword: 'ELSE' },
      { id: 'end', type: 'keyword', category: 'CASE', displayText: 'END', keyword: 'END' },
      { id: 'nullif', type: 'function', category: 'CASE', displayText: 'NULLIF()', functionName: 'NULLIF', placeholder: 'val1, val2' },
    ] as DraggableBlockData[],
  },
  {
    name: 'SET OPERATIONS',
    color: 'highlight' as const,
    blocks: [
      { id: 'union', type: 'keyword', category: 'SET', displayText: 'UNION', keyword: 'UNION' },
      { id: 'union-all', type: 'keyword', category: 'SET', displayText: 'UNION ALL', keyword: 'UNION ALL' },
      { id: 'intersect', type: 'keyword', category: 'SET', displayText: 'INTERSECT', keyword: 'INTERSECT' },
      { id: 'except', type: 'keyword', category: 'SET', displayText: 'EXCEPT', keyword: 'EXCEPT' },
    ] as DraggableBlockData[],
  },
  {
    name: 'COLUMNS',
    color: 'white' as const,
    blocks: [
      { id: 'col-id', type: 'column', category: 'SELECT', displayText: 'id', columnName: 'id' },
      { id: 'col-name', type: 'column', category: 'SELECT', displayText: 'name', columnName: 'name' },
      { id: 'col-email', type: 'column', category: 'SELECT', displayText: 'email', columnName: 'email' },
      { id: 'col-age', type: 'column', category: 'SELECT', displayText: 'age', columnName: 'age' },
      { id: 'col-city', type: 'column', category: 'SELECT', displayText: 'city', columnName: 'city' },
      { id: 'col-user-id', type: 'column', category: 'SELECT', displayText: 'user_id', columnName: 'user_id' },
      { id: 'col-product', type: 'column', category: 'SELECT', displayText: 'product', columnName: 'product' },
      { id: 'col-amount', type: 'column', category: 'SELECT', displayText: 'amount', columnName: 'amount' },
      { id: 'col-status', type: 'column', category: 'SELECT', displayText: 'status', columnName: 'status' },
    ] as DraggableBlockData[],
  },
];

export const CommandDock = memo(function CommandDock() {
  return (
    <div className="h-full overflow-hidden flex flex-col bg-terminal-blue-dark">
      <div className="flex-1 overflow-y-auto">
        {BLOCK_CATEGORIES.map((category) => (
          <BlockCategory
            key={category.name}
            name={category.name}
            blocks={category.blocks}
            color={category.color}
          />
        ))}
      </div>

      <div className="p-2 border-t border-terminal-gray bg-terminal-blue text-xs text-terminal-gray font-mono">
        Click blocks to insert SQL
      </div>
    </div>
  );
});
