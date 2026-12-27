import {
  CancelScope,
  PaymentStatus,
  Rates,
  Student,
  StudentDayRecord,
} from '../types/canteen';
import { getISOWeekday } from './nepaliDate';

export const DEFAULT_RATES: Rates = {
  morningFood: 72,
  dinner: 72,
  paneer: 75,
  masu: 75,
  egg: 30,
  guest: 80,
};

export function normalizeRates(input: Partial<Rates> | undefined | null): Rates {
  const result: Rates = { ...DEFAULT_RATES };
  if (!input) return result;
  for (const key of Object.keys(DEFAULT_RATES) as (keyof Rates)[]) {
    const value = Number(input[key]);
    if (Number.isFinite(value) && value >= 0) result[key] = value;
  }
  return result;
}

/**
 * Builds the auto-marked record for a student on a date.
 * Morning + Dinner are eaten; Paneer is auto-added on Monday for everyone;
 * Masu is auto-added on Wednesday & Saturday for non-veg students; Egg is manual.
 */
export function createDefaultDayRecord(
  student: Student,
  date: string,
  rates: Rates
): StudentDayRecord {
  const weekday = getISOWeekday(date); // 0 Sun ... 6 Sat
  const isMonday = weekday === 1;
  const autoMasu = student.type === 'nonveg' && (weekday === 3 || weekday === 6);

  return {
    studentId: student.id,
    date,
    morningFood: { eaten: true, price: rates.morningFood },
    dinner: { eaten: true, price: rates.dinner },
    paneer: { quantity: isMonday ? 1 : 0, unitPrice: rates.paneer },
    masu: { quantity: autoMasu ? 1 : 0, unitPrice: rates.masu },
    egg: { quantity: 0, unitPrice: rates.egg },
    additional: [],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Applies a canteen cancellation to one day record.
 * Whole-day cancel also clears extras and Additional entries so the day totals Rs. 0.
 */
export function applyCancelScope(record: StudentDayRecord, scope: CancelScope): StudentDayRecord {
  if (scope === 'morning') {
    return { ...record, morningFood: { ...record.morningFood, eaten: false } };
  }
  if (scope === 'dinner') {
    return { ...record, dinner: { ...record.dinner, eaten: false } };
  }
  return {
    ...record,
    morningFood: { ...record.morningFood, eaten: false },
    dinner: { ...record.dinner, eaten: false },
    paneer: { ...record.paneer, quantity: 0 },
    masu: { ...record.masu, quantity: 0 },
    egg: { ...record.egg, quantity: 0 },
    additional: [],
  };
}

export function isDayFullySkipped(record: StudentDayRecord | undefined): boolean {
  if (!record) return false;
  return (
    !record.morningFood.eaten &&
    !record.dinner.eaten &&
    record.paneer.quantity <= 0 &&
    record.masu.quantity <= 0 &&
    record.egg.quantity <= 0 &&
    record.additional.length === 0
  );
}

export interface DayCostBreakdown {
  morningFoodCost: number;
  dinnerCost: number;
  paneerCost: number;
  masuCost: number;
  eggCost: number;
  additionalCost: number;
  totalCost: number;
}

export function calculateDayCost(record?: StudentDayRecord | null): DayCostBreakdown {
  if (!record) {
    return {
      morningFoodCost: 0,
      dinnerCost: 0,
      paneerCost: 0,
      masuCost: 0,
      eggCost: 0,
      additionalCost: 0,
      totalCost: 0,
    };
  }

  const morningFoodCost = record.morningFood.eaten ? Math.max(0, record.morningFood.price) : 0;
  const dinnerCost = record.dinner.eaten ? Math.max(0, record.dinner.price) : 0;
  const paneerCost = Math.max(0, record.paneer.quantity) * Math.max(0, record.paneer.unitPrice);
  const masuCost = Math.max(0, record.masu.quantity) * Math.max(0, record.masu.unitPrice);
  const eggCost = Math.max(0, record.egg.quantity) * Math.max(0, record.egg.unitPrice);
  const additionalCost = (record.additional || []).reduce(
    (sum, item) => sum + Math.max(0, item.price),
    0
  );

  return {
    morningFoodCost,
    dinnerCost,
    paneerCost,
    masuCost,
    eggCost,
    additionalCost,
    totalCost:
      morningFoodCost + dinnerCost + paneerCost + masuCost + eggCost + additionalCost,
  };
}

export interface MonthlyStudentSummary {
  totalDays: number;
  totalAmount: number;
  morningFoodDays: number;
  morningFoodCost: number;
  dinnerDays: number;
  dinnerCost: number;
  paneerQuantity: number;
  paneerCost: number;
  masuQuantity: number;
  masuCost: number;
  eggQuantity: number;
  eggCost: number;
  additionalEntries: number;
  additionalTotal: number;
  dailyBreakdowns: Array<{
    date: string;
    record: StudentDayRecord;
    breakdown: DayCostBreakdown;
  }>;
}

export function aggregateStudentMonth(recordsList: StudentDayRecord[]): MonthlyStudentSummary {
  const summary: MonthlyStudentSummary = {
    totalDays: recordsList.length,
    totalAmount: 0,
    morningFoodDays: 0,
    morningFoodCost: 0,
    dinnerDays: 0,
    dinnerCost: 0,
    paneerQuantity: 0,
    paneerCost: 0,
    masuQuantity: 0,
    masuCost: 0,
    eggQuantity: 0,
    eggCost: 0,
    additionalEntries: 0,
    additionalTotal: 0,
    dailyBreakdowns: [],
  };

  const sorted = [...recordsList].sort((a, b) => a.date.localeCompare(b.date));

  for (const record of sorted) {
    const breakdown = calculateDayCost(record);

    if (record.morningFood.eaten) {
      summary.morningFoodDays += 1;
      summary.morningFoodCost += breakdown.morningFoodCost;
    }
    if (record.dinner.eaten) {
      summary.dinnerDays += 1;
      summary.dinnerCost += breakdown.dinnerCost;
    }
    if (record.paneer.quantity > 0) {
      summary.paneerQuantity += record.paneer.quantity;
      summary.paneerCost += breakdown.paneerCost;
    }
    if (record.masu.quantity > 0) {
      summary.masuQuantity += record.masu.quantity;
      summary.masuCost += breakdown.masuCost;
    }
    if (record.egg.quantity > 0) {
      summary.eggQuantity += record.egg.quantity;
      summary.eggCost += breakdown.eggCost;
    }
    summary.additionalEntries += record.additional?.length || 0;
    summary.additionalTotal += breakdown.additionalCost;
    summary.totalAmount += breakdown.totalCost;

    summary.dailyBreakdowns.push({ date: record.date, record, breakdown });
  }

  return summary;
}

export interface PaymentStatusInfo {
  status: PaymentStatus;
  due: number;
}

export function getPaymentStatus(total: number, paidAmount: number): PaymentStatusInfo {
  const paid = Math.max(0, paidAmount);
  const due = Math.max(0, total - paid);
  if (total <= 0) return { status: 'paid', due: 0 };
  if (paid <= 0) return { status: 'due', due };
  if (due <= 0) return { status: 'paid', due: 0 };
  return { status: 'partial', due };
}
