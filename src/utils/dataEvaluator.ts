import type { DataRow } from '@/types/data.types';
import type { WhereCondition, WhereClause, OrderByClause } from '@/types/sql.types';

export function evaluateWhereClause(
  rows: DataRow[],
  whereClause: WhereClause
): { passing: DataRow[]; filtered: string[] } {
  const passing: DataRow[] = [];
  const filtered: string[] = [];

  for (const row of rows) {
    const passes = evaluateConditions(row, whereClause.conditions, whereClause.logicalOperator);
    if (passes) {
      passing.push(row);
    } else {
      filtered.push(row._id);
    }
  }

  return { passing, filtered };
}

function evaluateConditions(
  row: DataRow,
  conditions: WhereCondition[],
  logicalOp: 'AND' | 'OR'
): boolean {
  if (conditions.length === 0) return true;

  const results = conditions.map((cond) => evaluateCondition(row, cond));

  if (logicalOp === 'AND') {
    return results.every(Boolean);
  } else {
    return results.some(Boolean);
  }
}

function evaluateCondition(row: DataRow, condition: WhereCondition): boolean {
  const columnName = condition.column.includes('.')
    ? condition.column.split('.')[1]
    : condition.column;

  const rowValue = row[columnName];
  const compareValue = condition.value;

  switch (condition.operator) {
    case '=':
      return rowValue === compareValue;
    case '<>':
      return rowValue !== compareValue;
    case '<':
      return Number(rowValue) < Number(compareValue);
    case '>':
      return Number(rowValue) > Number(compareValue);
    case '<=':
      return Number(rowValue) <= Number(compareValue);
    case '>=':
      return Number(rowValue) >= Number(compareValue);
    case 'LIKE':
      if (typeof rowValue === 'string' && typeof compareValue === 'string') {
        const pattern = compareValue.replace(/%/g, '.*').replace(/_/g, '.');
        return new RegExp(`^${pattern}$`, 'i').test(rowValue);
      }
      return false;
    case 'IN':
      if (Array.isArray(compareValue)) {
        return compareValue.includes(rowValue as string | number);
      }
      return false;
    case 'IS NULL':
      return rowValue === null || rowValue === undefined;
    case 'IS NOT NULL':
      return rowValue !== null && rowValue !== undefined;
    default:
      return true;
  }
}

export function sortRows(
  rows: DataRow[],
  orderBy: OrderByClause
): { sorted: DataRow[]; newOrder: string[] } {
  const sorted = [...rows].sort((a, b) => {
    for (const { column, direction } of orderBy.columns) {
      const columnName = column.includes('.') ? column.split('.')[1] : column;
      const aVal = a[columnName];
      const bVal = b[columnName];

      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      if (comparison !== 0) {
        return direction === 'DESC' ? -comparison : comparison;
      }
    }
    return 0;
  });

  return {
    sorted,
    newOrder: sorted.map((r) => r._id),
  };
}

export function limitRows(
  rows: DataRow[],
  count: number,
  offset: number = 0
): { limited: DataRow[]; removed: string[] } {
  const startIndex = offset;
  const endIndex = offset + count;

  const limited = rows.slice(startIndex, endIndex);
  const removed = [
    ...rows.slice(0, startIndex).map((r) => r._id),
    ...rows.slice(endIndex).map((r) => r._id),
  ];

  return { limited, removed };
}

export function selectColumns(
  rows: DataRow[],
  columns: string[]
): DataRow[] {
  if (columns.includes('*')) {
    return rows;
  }

  return rows.map((row) => {
    const selected: DataRow = {
      _id: row._id,
      _sourceTable: row._sourceTable,
      _visible: row._visible,
    };

    for (const col of columns) {
      const columnName = col.includes('.') ? col.split('.')[1] : col;
      if (row[columnName] !== undefined) {
        selected[columnName] = row[columnName];
      }
    }

    return selected;
  });
}
