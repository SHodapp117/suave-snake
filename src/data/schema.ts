import type { TableSchema, UserRow, OrderRow, DataRow } from '@/types/data.types';
import usersData from './users.json';
import ordersData from './orders.json';

export const USERS_SCHEMA: TableSchema = {
  name: 'users',
  columns: [
    { name: 'id', type: 'number' },
    { name: 'name', type: 'string' },
    { name: 'email', type: 'string' },
    { name: 'age', type: 'number' },
    { name: 'city', type: 'string' },
    { name: 'created_at', type: 'date' },
  ],
};

export const ORDERS_SCHEMA: TableSchema = {
  name: 'orders',
  columns: [
    { name: 'id', type: 'number' },
    { name: 'user_id', type: 'number' },
    { name: 'product', type: 'string' },
    { name: 'amount', type: 'number' },
    { name: 'status', type: 'string' },
    { name: 'order_date', type: 'date' },
  ],
};

export const SCHEMAS: Record<string, TableSchema> = {
  users: USERS_SCHEMA,
  orders: ORDERS_SCHEMA,
};

function addRowMetadata<T extends object>(
  rows: T[],
  tableName: string
): DataRow[] {
  return rows.map((row, index) => ({
    ...row,
    _id: `${tableName}-${index}`,
    _sourceTable: tableName,
    _visible: true,
  }));
}

export const USERS: UserRow[] = addRowMetadata(usersData, 'users') as UserRow[];
export const ORDERS: OrderRow[] = addRowMetadata(ordersData, 'orders') as OrderRow[];

export function getTableData(tableName: string): DataRow[] {
  switch (tableName.toLowerCase()) {
    case 'users':
      return USERS;
    case 'orders':
      return ORDERS;
    default:
      return [];
  }
}

export function getTableSchema(tableName: string): TableSchema | undefined {
  return SCHEMAS[tableName.toLowerCase()];
}
