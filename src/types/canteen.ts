export type StudentType = 'veg' | 'nonveg';

export interface Student {
  id: string;
  name: string;
  rollNo: string;
  type: StudentType;
  startDate: string; // ISO "YYYY-MM-DD" — auto-marking starts here
  active: boolean;
  createdAt: string;
}

export interface MealState {
  eaten: boolean;
  price: number;
}

export interface ExtraState {
  quantity: number;
  unitPrice: number;
}

export interface AdditionalItem {
  id: string;
  remark: string;
  price: number;
}

export interface StudentDayRecord {
  studentId: string;
  date: string; // ISO "YYYY-MM-DD"
  morningFood: MealState;
  dinner: MealState;
  paneer: ExtraState;
  masu: ExtraState;
  egg: ExtraState;
  additional: AdditionalItem[];
  updatedAt: string;
}

export interface PaymentRecord {
  amountPaid: number;
  paidAt?: string; // ISO date
}

export interface GuestEntry {
  id: string;
  name: string;
  date: string; // ISO "YYYY-MM-DD"
  meals: number;
  rate: number;
  remark: string;
  paid: boolean;
  createdAt: string;
}

export interface Rates {
  morningFood: number;
  dinner: number;
  paneer: number;
  masu: number;
  egg: number;
  guest: number;
}

export type CancelScope = 'whole' | 'morning' | 'dinner';

export type PaymentStatus = 'paid' | 'partial' | 'due';

export interface BackupPayload {
  app: 'canteen-manager';
  schemaVersion: number;
  exportedAt: string;
  rates: Rates;
  students: Student[];
  records: Record<string, StudentDayRecord>;
  payments: Record<string, PaymentRecord>;
  guests: GuestEntry[];
  lastActiveDate?: string;
}
