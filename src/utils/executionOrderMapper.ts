import type {
  ExecutionStep,
  ExecutionStepType,
  AnimationType,
  ParsedClause,
  FromClause,
  JoinClause,
  WhereClause,
  SelectClause,
  GroupByClause,
  HavingClause,
  OrderByClause,
  LimitClause,
  WhereCondition,
  CTEClause,
  WindowClause,
  WindowFunction,
  WindowFunctionType,
  CaseExpression,
} from '@/types/sql.types';

// SQL Logical Execution Order (CTE first, then standard order)
const EXECUTION_ORDER: ExecutionStepType[] = [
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
];

const ANIMATION_TYPE_MAP: Record<ExecutionStepType, AnimationType> = {
  CTE: 'grid-spawn',
  FROM: 'grid-spawn',
  JOIN: 'grid-merge',
  WHERE: 'cube-vaporize',
  GROUP_BY: 'cube-cluster',
  HAVING: 'cube-vaporize',
  WINDOW: 'window-scan',
  SELECT: 'column-highlight',
  DISTINCT: 'cube-vaporize',
  ORDER_BY: 'cube-reorder',
  LIMIT: 'cube-truncate',
};

export function mapASTToExecutionSteps(ast: any): ExecutionStep[] {
  if (!ast || ast.type !== 'select') return [];

  const clauses = extractClauses(ast);
  const steps: ExecutionStep[] = [];
  let orderCounter = 1;

  for (const stepType of EXECUTION_ORDER) {
    const clause = clauses[stepType];
    if (clause) {
      steps.push({
        id: `step-${orderCounter}`,
        type: stepType,
        order: orderCounter,
        clause: clause.text,
        parsed: clause.parsed,
        status: 'pending',
        animationType: ANIMATION_TYPE_MAP[stepType],
      });
      orderCounter++;
    }
  }

  return steps;
}

interface ClauseInfo {
  text: string;
  parsed: ParsedClause;
}

function extractClauses(ast: any): Partial<Record<ExecutionStepType, ClauseInfo>> {
  const clauses: Partial<Record<ExecutionStepType, ClauseInfo>> = {};

  // CTE (WITH clause) - processed first in execution order
  if (ast.with) {
    const ctes = Array.isArray(ast.with) ? ast.with : [ast.with];
    const firstCTE = ctes[0];
    if (firstCTE) {
      const cteName = firstCTE.name?.value || firstCTE.name || 'cte';
      const cteColumns = firstCTE.columns?.map((c: any) => c.column || c) || [];

      clauses.CTE = {
        text: `WITH ${cteName}${cteColumns.length > 0 ? ` (${cteColumns.join(', ')})` : ''} AS (...)`,
        parsed: {
          type: 'CTE',
          name: cteName,
          columns: cteColumns.length > 0 ? cteColumns : undefined,
          query: 'SELECT ...',
        } as CTEClause,
      };
    }
  }

  // FROM clause
  if (ast.from && ast.from.length > 0) {
    const fromTable = ast.from[0];
    const tableName = fromTable.table || fromTable.as || 'unknown';
    clauses.FROM = {
      text: `FROM ${tableName}`,
      parsed: {
        type: 'FROM',
        table: tableName,
        alias: fromTable.as,
      } as FromClause,
    };

    // JOIN clauses (subsequent items in from array with join property)
    for (let i = 1; i < ast.from.length; i++) {
      const joinItem = ast.from[i];
      if (joinItem.join) {
        const joinType = (joinItem.join || 'INNER').toUpperCase() as JoinClause['joinType'];
        const joinTable = joinItem.table || 'unknown';
        const condition = extractJoinCondition(joinItem.on);

        clauses.JOIN = {
          text: `${joinType} JOIN ${joinTable} ON ${formatCondition(condition)}`,
          parsed: {
            type: 'JOIN',
            joinType,
            table: joinTable,
            alias: joinItem.as,
            condition,
          } as JoinClause,
        };
      }
    }
  }

  // WHERE clause
  if (ast.where) {
    const conditions = extractWhereConditions(ast.where);
    clauses.WHERE = {
      text: `WHERE ${formatWhereConditions(conditions)}`,
      parsed: {
        type: 'WHERE',
        conditions,
        logicalOperator: ast.where.type === 'binary_expr' && ast.where.operator === 'OR' ? 'OR' : 'AND',
      } as WhereClause,
    };
  }

  // GROUP BY clause
  if (ast.groupby) {
    const columns = ast.groupby.map((g: any) => g.column || g.expr?.column || 'unknown');
    clauses.GROUP_BY = {
      text: `GROUP BY ${columns.join(', ')}`,
      parsed: {
        type: 'GROUP_BY',
        columns,
      } as GroupByClause,
    };
  }

  // HAVING clause
  if (ast.having) {
    clauses.HAVING = {
      text: 'HAVING ...',
      parsed: {
        type: 'HAVING',
        conditions: [],
        logicalOperator: 'AND',
      } as HavingClause,
    };
  }

  // WINDOW functions - check for window functions in SELECT columns
  if (ast.columns && Array.isArray(ast.columns)) {
    const windowFunctions = extractWindowFunctions(ast.columns);
    if (windowFunctions.length > 0) {
      const windowText = windowFunctions
        .map((wf) => `${wf.functionType}(${wf.column || ''}) OVER(...)`)
        .join(', ');

      clauses.WINDOW = {
        text: windowText,
        parsed: {
          type: 'WINDOW',
          functions: windowFunctions,
        } as WindowClause,
      };
    }
  }

  // SELECT clause (always present)
  if (ast.columns) {
    const columns = extractSelectColumns(ast.columns);
    const distinct = ast.distinct === 'DISTINCT';

    clauses.SELECT = {
      text: `SELECT ${distinct ? 'DISTINCT ' : ''}${columns.map((c) => c.expression).join(', ')}`,
      parsed: {
        type: 'SELECT',
        columns,
        distinct,
      } as SelectClause,
    };

    if (distinct) {
      clauses.DISTINCT = {
        text: 'DISTINCT',
        parsed: {
          type: 'SELECT',
          columns,
          distinct: true,
        } as SelectClause,
      };
    }
  }

  // ORDER BY clause
  if (ast.orderby) {
    const orderColumns = ast.orderby.map((o: any) => ({
      column: o.expr?.column || o.column || 'unknown',
      direction: (o.type || 'ASC').toUpperCase() as 'ASC' | 'DESC',
    }));

    clauses.ORDER_BY = {
      text: `ORDER BY ${orderColumns.map((c: any) => `${c.column} ${c.direction}`).join(', ')}`,
      parsed: {
        type: 'ORDER_BY',
        columns: orderColumns,
      } as OrderByClause,
    };
  }

  // LIMIT clause
  if (ast.limit) {
    const limitValue = ast.limit.value?.[0]?.value || ast.limit.value || 10;
    const offsetValue = ast.limit.value?.[1]?.value;

    clauses.LIMIT = {
      text: `LIMIT ${limitValue}${offsetValue ? ` OFFSET ${offsetValue}` : ''}`,
      parsed: {
        type: 'LIMIT',
        count: limitValue,
        offset: offsetValue,
      } as LimitClause,
    };
  }

  return clauses;
}

function extractJoinCondition(on: any): JoinClause['condition'] {
  if (!on) {
    return { leftColumn: 'id', operator: '=', rightColumn: 'id' };
  }

  if (on.type === 'binary_expr') {
    const leftCol = on.left?.column || on.left?.table + '.' + on.left?.column || 'unknown';
    const rightCol = on.right?.column || on.right?.table + '.' + on.right?.column || 'unknown';
    return {
      leftColumn: leftCol,
      operator: on.operator || '=',
      rightColumn: rightCol,
    };
  }

  return { leftColumn: 'id', operator: '=', rightColumn: 'id' };
}

function extractWhereConditions(where: any): WhereCondition[] {
  const conditions: WhereCondition[] = [];

  if (where.type === 'binary_expr') {
    if (where.operator === 'AND' || where.operator === 'OR') {
      conditions.push(...extractWhereConditions(where.left));
      conditions.push(...extractWhereConditions(where.right));
    } else {
      const column = where.left?.column || where.left?.table + '.' + where.left?.column || 'unknown';
      const value = where.right?.value ?? where.right?.column ?? null;
      conditions.push({
        column,
        operator: where.operator as WhereCondition['operator'],
        value,
      });
    }
  }

  return conditions;
}

function extractSelectColumns(columns: any): SelectClause['columns'] {
  if (columns === '*' || (Array.isArray(columns) && columns.length === 1 && columns[0] === '*')) {
    return [{ expression: '*', isAggregate: false }];
  }

  if (!Array.isArray(columns)) {
    return [{ expression: '*', isAggregate: false }];
  }

  return columns.map((col: any) => {
    if (col === '*') {
      return { expression: '*', isAggregate: false };
    }

    const isAggregate = col.expr?.type === 'aggr_func';
    const hasOver = !!col.expr?.over;
    const isCase = col.expr?.type === 'case';

    // Build expression string
    let expression: string;
    if (hasOver) {
      // Window function
      const funcName = col.expr.name || 'WINDOW_FUNC';
      const argCol = col.expr.args?.expr?.column || col.expr.args?.[0]?.column || '';
      expression = `${funcName}(${argCol}) OVER(...)`;
    } else if (isAggregate) {
      expression = `${col.expr.name}(${col.expr.args?.expr?.column || '*'})`;
    } else if (isCase) {
      expression = 'CASE ... END';
    } else {
      expression = col.expr?.column || col.expr?.name || col.as || '*';
    }

    // Build window function details if present
    let windowFunction: WindowFunction | undefined;
    if (hasOver) {
      const funcName = (col.expr.name || 'UNKNOWN').toUpperCase();
      const over = col.expr.over;

      windowFunction = {
        functionType: funcName as WindowFunctionType,
        column: col.expr.args?.expr?.column || col.expr.args?.[0]?.column,
        alias: col.as || `${funcName.toLowerCase()}_result`,
        partitionBy: over.partitionby?.map((p: any) => p.expr?.column || p.column),
        orderBy: over.orderby?.map((o: any) => ({
          column: o.expr?.column || o.column || 'unknown',
          direction: (o.type || 'ASC').toUpperCase() as 'ASC' | 'DESC',
        })),
      };
    }

    // Build CASE expression details if present
    let caseExpression: CaseExpression | undefined;
    if (isCase) {
      const conditions: CaseExpression['conditions'] = [];
      if (col.expr.args) {
        for (const arg of col.expr.args) {
          if (arg.type === 'when') {
            conditions.push({
              when: {
                column: arg.cond?.left?.column || 'unknown',
                operator: arg.cond?.operator || '=',
                value: arg.cond?.right?.value ?? null,
              },
              then: arg.result?.value || arg.result?.column,
            });
          }
        }
      }
      caseExpression = {
        type: 'CASE',
        conditions,
        else: col.expr.else?.value,
        alias: col.as,
      };
    }

    return {
      expression,
      alias: col.as,
      isAggregate: isAggregate && !hasOver,
      aggregateFunction: isAggregate ? col.expr.name?.toUpperCase() : undefined,
      isWindowFunction: hasOver,
      windowFunction,
      isCaseExpression: isCase,
      caseExpression,
    };
  });
}

function formatCondition(condition: JoinClause['condition']): string {
  return `${condition.leftColumn} ${condition.operator} ${condition.rightColumn}`;
}

function formatWhereConditions(conditions: WhereCondition[]): string {
  return conditions
    .map((c) => `${c.column} ${c.operator} ${JSON.stringify(c.value)}`)
    .join(' AND ');
}

// Window function names that we recognize
const WINDOW_FUNCTION_NAMES = [
  'ROW_NUMBER',
  'RANK',
  'DENSE_RANK',
  'NTILE',
  'LAG',
  'LEAD',
  'FIRST_VALUE',
  'LAST_VALUE',
  'NTH_VALUE',
  'CUME_DIST',
  'PERCENT_RANK',
];

// Aggregate functions that can be used as window functions with OVER
const AGGREGATE_WINDOW_FUNCTIONS = ['SUM', 'AVG', 'COUNT', 'MIN', 'MAX'];

function extractWindowFunctions(columns: any[]): WindowFunction[] {
  const windowFunctions: WindowFunction[] = [];

  for (const col of columns) {
    if (!col.expr) continue;

    // Check for window function (has over clause)
    if (col.expr.over) {
      const funcName = col.expr.name?.toUpperCase() ||
                       col.expr.type?.toUpperCase() ||
                       'UNKNOWN';

      // Determine if it's a window function or aggregate with OVER
      const isWindowFunc = WINDOW_FUNCTION_NAMES.includes(funcName);
      const isAggregateWindow = AGGREGATE_WINDOW_FUNCTIONS.includes(funcName);

      if (isWindowFunc || isAggregateWindow) {
        const over = col.expr.over;

        // Extract PARTITION BY columns
        const partitionBy = over.partitionby?.map((p: any) =>
          p.expr?.column || p.column || 'unknown'
        );

        // Extract ORDER BY columns
        const orderBy = over.orderby?.map((o: any) => ({
          column: o.expr?.column || o.column || 'unknown',
          direction: (o.type || 'ASC').toUpperCase() as 'ASC' | 'DESC',
        }));

        // Extract the column argument for aggregate functions
        let argColumn: string | undefined;
        if (col.expr.args) {
          if (col.expr.args.expr) {
            argColumn = col.expr.args.expr.column || col.expr.args.expr.value;
          } else if (Array.isArray(col.expr.args)) {
            argColumn = col.expr.args[0]?.column || col.expr.args[0]?.value;
          }
        }

        // Extract frame clause if present
        let frameClause: WindowFunction['frameClause'];
        if (over.window_frame) {
          frameClause = {
            type: over.window_frame.type?.toUpperCase() || 'ROWS',
            start: over.window_frame.start?.type || 'UNBOUNDED PRECEDING',
            end: over.window_frame.end?.type,
          };
        }

        // Extract offset for LAG/LEAD
        let offset: number | undefined;
        let defaultValue: string | number | null | undefined;
        if (funcName === 'LAG' || funcName === 'LEAD') {
          if (Array.isArray(col.expr.args) && col.expr.args.length > 1) {
            offset = col.expr.args[1]?.value;
            defaultValue = col.expr.args[2]?.value;
          }
        }

        windowFunctions.push({
          functionType: funcName as WindowFunctionType,
          column: argColumn,
          alias: col.as || `${funcName.toLowerCase()}_result`,
          partitionBy,
          orderBy,
          frameClause,
          offset,
          defaultValue,
        });
      }
    }

    // Check for CASE expression (useful for DS interviews)
    if (col.expr.type === 'case') {
      // CASE expressions are evaluated during SELECT phase
      // We can track them but they don't create a separate execution step
    }
  }

  return windowFunctions;
}

// Extract CASE expressions from columns (exported for potential future use)
export function extractCaseExpressions(columns: any[]): CaseExpression[] {
  const caseExpressions: CaseExpression[] = [];

  for (const col of columns) {
    if (!col.expr || col.expr.type !== 'case') continue;

    const caseExpr = col.expr;
    const conditions: CaseExpression['conditions'] = [];

    if (caseExpr.args) {
      for (const arg of caseExpr.args) {
        if (arg.type === 'when') {
          const whenCondition = arg.cond;
          const thenValue = arg.result?.value || arg.result?.column;

          if (whenCondition) {
            conditions.push({
              when: {
                column: whenCondition.left?.column || 'unknown',
                operator: whenCondition.operator || '=',
                value: whenCondition.right?.value ?? null,
              },
              then: thenValue,
            });
          }
        }
      }
    }

    caseExpressions.push({
      type: 'CASE',
      conditions,
      else: caseExpr.else?.value,
      alias: col.as,
    });
  }

  return caseExpressions;
}
