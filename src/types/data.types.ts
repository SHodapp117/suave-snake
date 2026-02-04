export interface DataRow {
  _id: string;
  _sourceTable: string;
  _visible: boolean;
  [key: string]: unknown;
}

export interface UserRow extends DataRow {
  _sourceTable: 'users';
  id: number;
  name: string;
  email: string;
  age: number;
  city: string;
  created_at: string;
}

export interface OrderRow extends DataRow {
  _sourceTable: 'orders';
  id: number;
  user_id: number;
  product: string;
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  order_date: string;
}

export interface JoinedRow extends DataRow {
  _primaryRowId: string | null;
  _secondaryRowId: string | null;
  _joinType: 'matched' | 'left_only' | 'right_only';
}

export interface GridConfig {
  tableName: string;
  color: 'green' | 'blue' | 'merged';
  columns: ColumnConfig[];
  rows: DataRow[];
}

export interface ColumnConfig {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  width: number;
  isHighlighted: boolean;
}

export interface TableSchema {
  name: string;
  columns: Array<{
    name: string;
    type: 'string' | 'number' | 'date' | 'boolean';
  }>;
}
