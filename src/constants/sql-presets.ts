// SQL Preset Examples for Data Science Interviews
// Organized from Basic to Advanced

export interface SQLPreset {
  id: string;
  name: string;
  category: 'basic' | 'intermediate' | 'advanced' | 'expert';
  description: string;
  sql: string;
  concepts: string[];
}

export const SQL_PRESETS: SQLPreset[] = [
  // ============ BASIC ============
  {
    id: 'basic-select',
    name: 'Simple SELECT',
    category: 'basic',
    description: 'Basic SELECT with all columns',
    sql: `SELECT *
FROM users`,
    concepts: ['SELECT', 'FROM'],
  },
  {
    id: 'basic-select-columns',
    name: 'SELECT Columns',
    category: 'basic',
    description: 'Select specific columns',
    sql: `SELECT name, email, city
FROM users`,
    concepts: ['SELECT', 'Column Selection'],
  },
  {
    id: 'basic-where',
    name: 'WHERE Filter',
    category: 'basic',
    description: 'Filter rows with WHERE clause',
    sql: `SELECT name, age, city
FROM users
WHERE age > 25`,
    concepts: ['WHERE', 'Comparison Operators'],
  },
  {
    id: 'basic-order',
    name: 'ORDER BY',
    category: 'basic',
    description: 'Sort results by column',
    sql: `SELECT name, age
FROM users
ORDER BY age DESC`,
    concepts: ['ORDER BY', 'ASC/DESC'],
  },
  {
    id: 'basic-limit',
    name: 'LIMIT Results',
    category: 'basic',
    description: 'Limit number of returned rows',
    sql: `SELECT name, age
FROM users
ORDER BY age DESC
LIMIT 3`,
    concepts: ['LIMIT', 'Top N'],
  },

  // ============ INTERMEDIATE ============
  {
    id: 'int-inner-join',
    name: 'INNER JOIN',
    category: 'intermediate',
    description: 'Join two tables on matching keys',
    sql: `SELECT users.name, orders.product, orders.amount
FROM users
INNER JOIN orders ON users.id = orders.user_id`,
    concepts: ['INNER JOIN', 'ON'],
  },
  {
    id: 'int-left-join',
    name: 'LEFT JOIN',
    category: 'intermediate',
    description: 'Keep all left table rows, match right where possible',
    sql: `SELECT users.name, orders.product
FROM users
LEFT JOIN orders ON users.id = orders.user_id`,
    concepts: ['LEFT JOIN', 'NULL handling'],
  },
  {
    id: 'int-aggregate',
    name: 'Aggregations',
    category: 'intermediate',
    description: 'COUNT, SUM, AVG aggregate functions',
    sql: `SELECT
  COUNT(*) as total_orders,
  SUM(amount) as total_revenue,
  AVG(amount) as avg_order
FROM orders`,
    concepts: ['COUNT', 'SUM', 'AVG', 'Aliases'],
  },
  {
    id: 'int-group-by',
    name: 'GROUP BY',
    category: 'intermediate',
    description: 'Group rows and aggregate per group',
    sql: `SELECT city, COUNT(*) as user_count
FROM users
GROUP BY city
ORDER BY user_count DESC`,
    concepts: ['GROUP BY', 'COUNT', 'Aggregation'],
  },
  {
    id: 'int-having',
    name: 'HAVING Filter',
    category: 'intermediate',
    description: 'Filter groups after aggregation',
    sql: `SELECT city, COUNT(*) as user_count
FROM users
GROUP BY city
HAVING COUNT(*) > 1`,
    concepts: ['HAVING', 'GROUP BY', 'Post-aggregation Filter'],
  },
  {
    id: 'int-multiple-conditions',
    name: 'Multiple WHERE',
    category: 'intermediate',
    description: 'Combine conditions with AND/OR',
    sql: `SELECT name, age, city
FROM users
WHERE age > 30 AND city = 'Santa Barbara'`,
    concepts: ['AND', 'OR', 'Multiple Conditions'],
  },

  // ============ ADVANCED ============
  {
    id: 'adv-row-number',
    name: 'ROW_NUMBER()',
    category: 'advanced',
    description: 'Assign sequential numbers to rows',
    sql: `SELECT
  name,
  age,
  ROW_NUMBER() OVER (ORDER BY age DESC) as rank
FROM users`,
    concepts: ['ROW_NUMBER', 'OVER', 'Window Functions'],
  },
  {
    id: 'adv-rank',
    name: 'RANK vs DENSE_RANK',
    category: 'advanced',
    description: 'Ranking with ties handling',
    sql: `SELECT
  name,
  age,
  RANK() OVER (ORDER BY age DESC) as rank,
  DENSE_RANK() OVER (ORDER BY age DESC) as dense_rank
FROM users`,
    concepts: ['RANK', 'DENSE_RANK', 'Tie Handling'],
  },
  {
    id: 'adv-partition',
    name: 'PARTITION BY',
    category: 'advanced',
    description: 'Window function with partitions',
    sql: `SELECT
  name,
  city,
  age,
  ROW_NUMBER() OVER (PARTITION BY city ORDER BY age) as city_rank
FROM users`,
    concepts: ['PARTITION BY', 'Grouped Windows'],
  },
  {
    id: 'adv-lag-lead',
    name: 'LAG / LEAD',
    category: 'advanced',
    description: 'Access previous/next row values',
    sql: `SELECT
  name,
  age,
  LAG(age) OVER (ORDER BY age) as prev_age,
  LEAD(age) OVER (ORDER BY age) as next_age
FROM users`,
    concepts: ['LAG', 'LEAD', 'Row Comparison'],
  },
  {
    id: 'adv-running-total',
    name: 'Running Total',
    category: 'advanced',
    description: 'Cumulative sum with window function',
    sql: `SELECT
  product,
  amount,
  SUM(amount) OVER (ORDER BY id) as running_total
FROM orders`,
    concepts: ['SUM OVER', 'Running Total', 'Cumulative'],
  },
  {
    id: 'adv-case-when',
    name: 'CASE WHEN',
    category: 'advanced',
    description: 'Conditional logic in SELECT',
    sql: `SELECT
  name,
  age,
  CASE
    WHEN age >= 30 THEN 'Senior'
    WHEN age >= 25 THEN 'Mid'
    ELSE 'Junior'
  END as level
FROM users`,
    concepts: ['CASE', 'WHEN', 'THEN', 'ELSE', 'Conditional'],
  },

  // ============ EXPERT ============
  {
    id: 'exp-cte-basic',
    name: 'CTE (WITH)',
    category: 'expert',
    description: 'Common Table Expression for readability',
    sql: `WITH high_spenders AS (
  SELECT user_id, SUM(amount) as total
  FROM orders
  GROUP BY user_id
  HAVING SUM(amount) > 1000
)
SELECT users.name, high_spenders.total
FROM users
INNER JOIN high_spenders ON users.id = high_spenders.user_id`,
    concepts: ['CTE', 'WITH', 'Subquery Alternative'],
  },
  {
    id: 'exp-percentile',
    name: 'Percentile Rank',
    category: 'expert',
    description: 'Calculate percentile of each row',
    sql: `SELECT
  name,
  amount,
  NTILE(4) OVER (ORDER BY amount) as quartile
FROM orders`,
    concepts: ['NTILE', 'Percentile', 'Quartiles'],
  },
  {
    id: 'exp-first-last',
    name: 'FIRST/LAST Value',
    category: 'expert',
    description: 'Get first or last value in window',
    sql: `SELECT
  name,
  city,
  age,
  FIRST_VALUE(name) OVER (PARTITION BY city ORDER BY age) as youngest_in_city
FROM users`,
    concepts: ['FIRST_VALUE', 'LAST_VALUE', 'Window Frames'],
  },
  {
    id: 'exp-moving-avg',
    name: 'Moving Average',
    category: 'expert',
    description: '3-row moving average',
    sql: `SELECT
  product,
  amount,
  AVG(amount) OVER (
    ORDER BY id
    ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
  ) as moving_avg
FROM orders`,
    concepts: ['Moving Average', 'ROWS BETWEEN', 'Frame Clause'],
  },
  {
    id: 'exp-yoy-comparison',
    name: 'YoY Comparison',
    category: 'expert',
    description: 'Compare with previous period using LAG',
    sql: `SELECT
  user_id,
  amount,
  LAG(amount, 1) OVER (PARTITION BY user_id ORDER BY id) as prev_order,
  amount - LAG(amount, 1) OVER (PARTITION BY user_id ORDER BY id) as change
FROM orders`,
    concepts: ['LAG with Offset', 'Period Comparison', 'Delta'],
  },
  {
    id: 'exp-top-n-per-group',
    name: 'Top N Per Group',
    category: 'expert',
    description: 'Classic interview question: top 2 per city',
    sql: `SELECT name, city, age
FROM (
  SELECT
    name,
    city,
    age,
    ROW_NUMBER() OVER (PARTITION BY city ORDER BY age DESC) as rn
  FROM users
) ranked
WHERE rn <= 2`,
    concepts: ['Top N', 'Subquery', 'ROW_NUMBER', 'PARTITION BY'],
  },
  {
    id: 'exp-dedup',
    name: 'Deduplication',
    category: 'expert',
    description: 'Remove duplicates keeping latest',
    sql: `SELECT *
FROM (
  SELECT
    *,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY id DESC) as rn
  FROM orders
) deduped
WHERE rn = 1`,
    concepts: ['Deduplication', 'ROW_NUMBER', 'Keep Latest'],
  },
  {
    id: 'exp-gap-detection',
    name: 'Gap Detection',
    category: 'expert',
    description: 'Find gaps in sequences using LAG',
    sql: `SELECT
  id,
  user_id,
  LAG(id) OVER (ORDER BY id) as prev_id,
  id - LAG(id) OVER (ORDER BY id) as gap
FROM orders`,
    concepts: ['Gap Analysis', 'LAG', 'Sequence Detection'],
  },
];

// Group presets by category for UI display
export const PRESET_CATEGORIES = [
  { id: 'basic', name: 'Basic', color: 'terminal-success' },
  { id: 'intermediate', name: 'Intermediate', color: 'terminal-highlight' },
  { id: 'advanced', name: 'Advanced', color: 'terminal-accent' },
  { id: 'expert', name: 'Expert', color: 'terminal-error' },
] as const;

export function getPresetsByCategory(category: SQLPreset['category']): SQLPreset[] {
  return SQL_PRESETS.filter((p) => p.category === category);
}
