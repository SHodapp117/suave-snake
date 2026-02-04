import type {
  ExecutionStep,
  FromClause,
  JoinClause,
  WhereClause,
  WhereCondition,
  GroupByClause,
  HavingClause,
  WindowClause,
  SelectClause,
  OrderByClause,
  LimitClause,
  CTEClause,
} from '@/types/sql.types';

/**
 * Generates a human-readable description of what an execution step is doing
 */
export function getOperationDescription(step: ExecutionStep): {
  action: string;
  details: string;
  icon: string;
} {
  switch (step.type) {
    case 'CTE': {
      const cte = step.parsed as CTEClause;
      return {
        action: 'Building CTE',
        details: `Creating temporary result "${cte.name}"`,
        icon: '📦',
      };
    }

    case 'FROM': {
      const from = step.parsed as FromClause;
      return {
        action: 'Loading Data',
        details: `Reading all rows from "${from.table}"`,
        icon: '📂',
      };
    }

    case 'JOIN': {
      const join = step.parsed as JoinClause;
      const joinTypeText = join.joinType === 'INNER' ? 'Matching' :
                          join.joinType === 'LEFT' ? 'Left joining' :
                          join.joinType === 'RIGHT' ? 'Right joining' : 'Joining';
      return {
        action: `${join.joinType} JOIN`,
        details: `${joinTypeText} with "${join.table}" on ${join.condition.leftColumn} = ${join.condition.rightColumn}`,
        icon: '🔗',
      };
    }

    case 'WHERE': {
      const where = step.parsed as WhereClause;
      const conditionText = where.conditions.map(formatCondition).join(` ${where.logicalOperator} `);
      return {
        action: 'Filtering Rows',
        details: `Keeping rows where ${conditionText}`,
        icon: '🔍',
      };
    }

    case 'GROUP_BY': {
      const groupBy = step.parsed as GroupByClause;
      return {
        action: 'Grouping Data',
        details: `Grouping by ${groupBy.columns.join(', ')}`,
        icon: '📊',
      };
    }

    case 'HAVING': {
      const having = step.parsed as HavingClause;
      const conditionText = having.conditions
        .map(c => `${c.aggregateFunction}(${c.column}) ${c.operator} ${c.value}`)
        .join(` ${having.logicalOperator} `);
      return {
        action: 'Filtering Groups',
        details: `Keeping groups where ${conditionText}`,
        icon: '📋',
      };
    }

    case 'WINDOW': {
      const window = step.parsed as WindowClause;
      const funcNames = window.functions.map(f => f.functionType).join(', ');
      return {
        action: 'Window Functions',
        details: `Computing ${funcNames} across rows`,
        icon: '📈',
      };
    }

    case 'SELECT': {
      const select = step.parsed as SelectClause;
      const colNames = select.columns.slice(0, 3).map(c => c.alias || c.expression);
      const suffix = select.columns.length > 3 ? ` +${select.columns.length - 3} more` : '';
      return {
        action: 'Selecting Columns',
        details: `Projecting: ${colNames.join(', ')}${suffix}`,
        icon: '✨',
      };
    }

    case 'DISTINCT': {
      return {
        action: 'Removing Duplicates',
        details: 'Keeping only unique rows',
        icon: '🎯',
      };
    }

    case 'ORDER_BY': {
      const orderBy = step.parsed as OrderByClause;
      const orderText = orderBy.columns
        .map(c => `${c.column} ${c.direction}`)
        .join(', ');
      return {
        action: 'Sorting Results',
        details: `Ordering by ${orderText}`,
        icon: '↕️',
      };
    }

    case 'LIMIT': {
      const limit = step.parsed as LimitClause;
      const offsetText = limit.offset ? ` (starting at row ${limit.offset + 1})` : '';
      return {
        action: 'Limiting Results',
        details: `Taking first ${limit.count} rows${offsetText}`,
        icon: '✂️',
      };
    }

    default:
      return {
        action: 'Processing',
        details: 'Executing step...',
        icon: '⚙️',
      };
  }
}

function formatCondition(condition: WhereCondition): string {
  const { column, operator, value } = condition;

  if (operator === 'IS NULL') {
    return `${column} is null`;
  }
  if (operator === 'IS NOT NULL') {
    return `${column} is not null`;
  }
  if (operator === 'IN' && Array.isArray(value)) {
    return `${column} in (${value.join(', ')})`;
  }
  if (operator === 'BETWEEN' && Array.isArray(value)) {
    return `${column} between ${value[0]} and ${value[1]}`;
  }
  if (operator === 'LIKE') {
    return `${column} matches "${value}"`;
  }

  const opSymbol = operator === '=' ? '=' :
                   operator === '<>' ? '≠' :
                   operator === '<=' ? '≤' :
                   operator === '>=' ? '≥' : operator;

  const displayValue = typeof value === 'string' ? `"${value}"` : value;
  return `${column} ${opSymbol} ${displayValue}`;
}

/**
 * Get a color class based on the step type
 */
export function getStepColor(type: string): {
  bg: string;
  text: string;
  border: string;
  glow: string;
} {
  switch (type) {
    case 'FROM':
    case 'CTE':
      return {
        bg: 'bg-terminal-success/20',
        text: 'text-terminal-success',
        border: 'border-terminal-success',
        glow: 'shadow-[0_0_20px_rgba(0,255,65,0.3)]',
      };
    case 'JOIN':
      return {
        bg: 'bg-terminal-accent/20',
        text: 'text-terminal-accent',
        border: 'border-terminal-accent',
        glow: 'shadow-[0_0_20px_rgba(0,229,255,0.3)]',
      };
    case 'WHERE':
    case 'HAVING':
      return {
        bg: 'bg-terminal-warning/20',
        text: 'text-terminal-warning',
        border: 'border-terminal-warning',
        glow: 'shadow-[0_0_20px_rgba(255,199,0,0.3)]',
      };
    case 'SELECT':
    case 'DISTINCT':
      return {
        bg: 'bg-terminal-highlight/20',
        text: 'text-terminal-highlight',
        border: 'border-terminal-highlight',
        glow: 'shadow-[0_0_20px_rgba(255,0,128,0.3)]',
      };
    case 'ORDER_BY':
    case 'LIMIT':
      return {
        bg: 'bg-purple-500/20',
        text: 'text-purple-400',
        border: 'border-purple-400',
        glow: 'shadow-[0_0_20px_rgba(168,85,247,0.3)]',
      };
    case 'GROUP_BY':
    case 'WINDOW':
      return {
        bg: 'bg-orange-500/20',
        text: 'text-orange-400',
        border: 'border-orange-400',
        glow: 'shadow-[0_0_20px_rgba(251,146,60,0.3)]',
      };
    default:
      return {
        bg: 'bg-terminal-gray/20',
        text: 'text-terminal-white',
        border: 'border-terminal-gray',
        glow: '',
      };
  }
}
