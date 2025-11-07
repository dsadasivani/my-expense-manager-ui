export interface Expense {
  id: string;
  date: string; // ISO string (yyyy-mm-dd)
  category: string; // e.g., Food, Travel, Rent
  description?: string;
  amount: number; // in minor units or decimal (decimals assumed here)
  paymentMethod?: string; // UPI, Card, Cash, etc.
  tags?: string[];
}

export interface PagedResponse<T> {
  data: T[];
  total: number;
}

export interface Recurrence {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  interval?: number; // default 1
  count?: number; // occurrences
  until?: string; // ISO date (inclusive)
}
export interface Expense {
  id: string;
  date: string;
  category: string;
  description?: string;
  amount: number;
  paymentMethod?: string;
  tags?: string[];
  recurrence?: Recurrence; // NEW
}
