import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BackupPayload,
  CancelScope,
  GuestEntry,
  PaymentRecord,
  Rates,
  Student,
  StudentDayRecord,
  StudentType,
} from '../types/canteen';
import {
  applyCancelScope,
  createDefaultDayRecord,
  DEFAULT_RATES,
  normalizeRates,
} from '../utils/billing';
import { getDatesBetween, getTodayISODate } from '../utils/nepaliDate';

export const CURRENT_SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'wrc_canteen_manager_v1';

export function recordKey(studentId: string, date: string): string {
  return `${studentId}|${date}`;
}

export function paymentKey(studentId: string, monthKey: string): string {
  return `${studentId}|${monthKey}`;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export interface AddStudentInput {
  name: string;
  rollNo: string;
  type: StudentType;
  startDate: string;
}

export interface AddGuestInput {
  name: string;
  date: string;
  meals: number;
  rate: number;
  remark: string;
  paid: boolean;
}

export interface ActionResult {
  success: boolean;
  error?: string;
}

export interface CanteenState {
  schemaVersion: number;
  rates: Rates;
  students: Student[];
  records: Record<string, StudentDayRecord>;
  payments: Record<string, PaymentRecord>;
  guests: GuestEntry[];
  lastActiveDate: string;

  // Students
  addStudent: (input: AddStudentInput) => ActionResult;
  updateStudent: (
    id: string,
    updates: Partial<Pick<Student, 'name' | 'rollNo' | 'type' | 'startDate' | 'active'>>
  ) => ActionResult;
  removeStudent: (id: string) => void;

  // Auto-marking
  runCatchup: () => number;
  ensureRecordsForDate: (date: string) => number;
  ensureStudentRange: (studentId: string, fromDate: string, toDate: string) => number;

  // Daily register
  setMealEaten: (
    studentId: string,
    date: string,
    meal: 'morningFood' | 'dinner',
    eaten: boolean
  ) => void;
  setExtraQuantity: (
    studentId: string,
    date: string,
    extra: 'paneer' | 'masu' | 'egg',
    quantity: number
  ) => void;
  cancelWholeDay: (studentId: string, date: string) => void;
  restoreDayDefaults: (studentId: string, date: string) => void;
  addAdditional: (studentId: string, date: string, remark: string, price: number) => boolean;
  removeAdditional: (studentId: string, date: string, itemId: string) => void;
  cancelRange: (
    studentIds: string[],
    fromDate: string,
    toDate: string,
    scope: CancelScope
  ) => number;

  // Payments
  setPayment: (studentId: string, monthKey: string, amountPaid: number, paidAt?: string) => void;

  // Guests
  addGuest: (input: AddGuestInput) => void;
  updateGuest: (id: string, updates: Partial<Omit<GuestEntry, 'id' | 'createdAt'>>) => void;
  removeGuest: (id: string) => void;
  toggleGuestPaid: (id: string) => void;

  // Rates & data
  updateRates: (updates: Partial<Rates>) => void;
  exportBackup: () => BackupPayload;
  importBackup: (payload: unknown) => ActionResult;
  clearAllData: () => void;
}

export const useCanteenStore = create<CanteenState>()(
  persist(
    (set, get) => {
      const mutateRecord = (
        studentId: string,
        date: string,
        updater: (record: StudentDayRecord) => StudentDayRecord
      ) => {
        const state = get();
        const student = state.students.find((s) => s.id === studentId);
        if (!student) return;
        const key = recordKey(studentId, date);
        const existing = state.records[key] || createDefaultDayRecord(student, date, state.rates);
        const updated: StudentDayRecord = {
          ...updater(existing),
          updatedAt: new Date().toISOString(),
        };
        set({ records: { ...state.records, [key]: updated } });
      };

      const ensureStudentRange = (studentId: string, fromDate: string, toDate: string): number => {
        const today = getTodayISODate();
        const end = toDate > today ? today : toDate;
        if (!fromDate || fromDate > end) return 0;
        const dates = getDatesBetween(fromDate, end);
        let created = 0;

        set((state) => {
          const student = state.students.find((s) => s.id === studentId);
          if (!student || !student.active) return state;
          const newRecords = { ...state.records };
          for (const date of dates) {
            if (date < student.startDate) continue;
            const key = recordKey(studentId, date);
            if (!newRecords[key]) {
              newRecords[key] = createDefaultDayRecord(student, date, state.rates);
              created += 1;
            }
          }
          return created > 0 ? { records: newRecords } : state;
        });

        return created;
      };

      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        rates: { ...DEFAULT_RATES },
        students: [],
        records: {},
        payments: {},
        guests: [],
        lastActiveDate: getTodayISODate(),

        addStudent: (input) => {
          const name = input.name.trim();
          const rollNo = input.rollNo.trim();
          if (!name) return { success: false, error: 'Name is required.' };
          if (!rollNo) return { success: false, error: 'Roll No is required.' };
          if (!input.startDate) return { success: false, error: 'Start date is required.' };
          const students = get().students;
          if (students.some((s) => s.rollNo.toLowerCase() === rollNo.toLowerCase())) {
            return { success: false, error: `Roll No "${rollNo}" already exists.` };
          }

          const student: Student = {
            id: makeId('stu'),
            name,
            rollNo,
            type: input.type,
            startDate: input.startDate,
            active: true,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({ students: [...state.students, student] }));
          get().ensureStudentRange(student.id, student.startDate, getTodayISODate());
          return { success: true };
        },

        updateStudent: (id, updates) => {
          const state = get();
          const existing = state.students.find((s) => s.id === id);
          if (!existing) return { success: false, error: 'Student not found.' };

          const nextName = updates.name !== undefined ? updates.name.trim() : existing.name;
          const nextRoll = updates.rollNo !== undefined ? updates.rollNo.trim() : existing.rollNo;
          if (!nextName) return { success: false, error: 'Name is required.' };
          if (!nextRoll) return { success: false, error: 'Roll No is required.' };
          if (!(updates.startDate ?? existing.startDate)) {
            return { success: false, error: 'Start date is required.' };
          }
          if (
            state.students.some(
              (s) => s.id !== id && s.rollNo.toLowerCase() === nextRoll.toLowerCase()
            )
          ) {
            return { success: false, error: `Roll No "${nextRoll}" already exists.` };
          }

          const updated: Student = {
            ...existing,
            ...updates,
            name: nextName,
            rollNo: nextRoll,
          };
          set((current) => ({
            students: current.students.map((s) => (s.id === id ? updated : s)),
          }));

          // Fill missing days when reactivated or when start date moved earlier.
          if (updated.active) {
            if (!existing.active) {
              get().ensureStudentRange(id, getTodayISODate(), getTodayISODate());
            } else if (existing.startDate !== updated.startDate) {
              get().ensureStudentRange(id, updated.startDate, getTodayISODate());
            }
          }
          return { success: true };
        },

        removeStudent: (id) => {
          set((state) => {
            const records: Record<string, StudentDayRecord> = {};
            for (const [key, record] of Object.entries(state.records)) {
              if (record.studentId !== id) records[key] = record;
            }
            const payments: Record<string, PaymentRecord> = {};
            const prefix = `${id}|`;
            for (const [key, payment] of Object.entries(state.payments)) {
              if (!key.startsWith(prefix)) payments[key] = payment;
            }
            return {
              students: state.students.filter((s) => s.id !== id),
              records,
              payments,
            };
          });
        },

        runCatchup: () => {
          const today = getTodayISODate();
          const state = get();
          const base =
            state.lastActiveDate && state.lastActiveDate <= today
              ? state.lastActiveDate
              : today;
          let created = 0;
          for (const student of state.students) {
            if (!student.active) continue;
            const start = student.startDate > base ? student.startDate : base;
            if (start > today) continue;
            created += get().ensureStudentRange(student.id, start, today);
          }
          if (state.lastActiveDate !== today) set({ lastActiveDate: today });
          return created;
        },

        ensureRecordsForDate: (date) => {
          const today = getTodayISODate();
          if (date > today) return 0;
          let created = 0;

          set((state) => {
            const newRecords = { ...state.records };
            for (const student of state.students) {
              if (!student.active || date < student.startDate) continue;
              const key = recordKey(student.id, date);
              if (!newRecords[key]) {
                newRecords[key] = createDefaultDayRecord(student, date, state.rates);
                created += 1;
              }
            }
            return created > 0 ? { records: newRecords } : state;
          });

          return created;
        },

        ensureStudentRange,

        setMealEaten: (studentId, date, meal, eaten) => {
          mutateRecord(studentId, date, (record) => ({
            ...record,
            [meal]: { ...record[meal], eaten },
          }));
        },

        setExtraQuantity: (studentId, date, extra, quantity) => {
          mutateRecord(studentId, date, (record) => ({
            ...record,
            [extra]: {
              ...record[extra],
              quantity: Math.max(0, Math.floor(quantity)),
            },
          }));
        },

        cancelWholeDay: (studentId, date) => {
          mutateRecord(studentId, date, (record) => applyCancelScope(record, 'whole'));
        },

        restoreDayDefaults: (studentId, date) => {
          const state = get();
          const student = state.students.find((s) => s.id === studentId);
          if (!student) return;
          const key = recordKey(studentId, date);
          set({
            records: {
              ...state.records,
              [key]: createDefaultDayRecord(student, date, state.rates),
            },
          });
        },

        addAdditional: (studentId, date, remark, price) => {
          const trimmed = remark.trim();
          const safePrice = Math.max(0, Number(price) || 0);
          if (!trimmed) return false;
          mutateRecord(studentId, date, (record) => ({
            ...record,
            additional: [
              ...record.additional,
              { id: makeId('add'), remark: trimmed, price: safePrice },
            ],
          }));
          return true;
        },

        removeAdditional: (studentId, date, itemId) => {
          mutateRecord(studentId, date, (record) => ({
            ...record,
            additional: record.additional.filter((item) => item.id !== itemId),
          }));
        },

        cancelRange: (studentIds, fromDate, toDate, scope) => {
          if (!fromDate || !toDate || fromDate > toDate) return 0;
          const today = getTodayISODate();
          const dates = getDatesBetween(fromDate, toDate);
          let changed = 0;

          set((state) => {
            const newRecords = { ...state.records };
            const now = new Date().toISOString();
            for (const studentId of studentIds) {
              const student = state.students.find((s) => s.id === studentId);
              if (!student) continue;
              for (const date of dates) {
                if (date > today || date < student.startDate) continue;
                const key = recordKey(studentId, date);
                const base =
                  newRecords[key] || createDefaultDayRecord(student, date, state.rates);
                newRecords[key] = {
                  ...applyCancelScope(base, scope),
                  updatedAt: now,
                };
                changed += 1;
              }
            }
            return changed > 0 ? { records: newRecords } : state;
          });

          return changed;
        },

        setPayment: (studentId, monthKey, amountPaid, paidAt) => {
          const amount = Math.max(0, Number(amountPaid) || 0);
          const key = paymentKey(studentId, monthKey);
          set((state) => {
            const payments = { ...state.payments };
            if (amount <= 0) {
              delete payments[key];
            } else {
              payments[key] = {
                amountPaid: amount,
                paidAt: paidAt || state.payments[key]?.paidAt || getTodayISODate(),
              };
            }
            return { payments };
          });
        },

        addGuest: (input) => {
          const name = input.name.trim();
          if (!name || !input.date) return;
          const guest: GuestEntry = {
            id: makeId('guest'),
            name,
            date: input.date,
            meals: Math.max(1, Math.floor(Number(input.meals) || 1)),
            rate: Math.max(0, Number(input.rate) || 0),
            remark: input.remark.trim(),
            paid: Boolean(input.paid),
            createdAt: new Date().toISOString(),
          };
          set((state) => ({ guests: [...state.guests, guest] }));
        },

        updateGuest: (id, updates) => {
          set((state) => ({
            guests: state.guests.map((guest) => {
              if (guest.id !== id) return guest;
              const name = updates.name !== undefined ? updates.name.trim() : guest.name;
              const date = updates.date !== undefined ? updates.date : guest.date;
              const meals =
                updates.meals !== undefined
                  ? Math.max(1, Math.floor(Number(updates.meals) || 1))
                  : guest.meals;
              const rate =
                updates.rate !== undefined
                  ? Math.max(0, Number(updates.rate) || 0)
                  : guest.rate;
              const remark =
                updates.remark !== undefined ? updates.remark.trim() : guest.remark;
              const paid = updates.paid !== undefined ? Boolean(updates.paid) : guest.paid;
              if (!name || !date) return guest;
              return { ...guest, name, date, meals, rate, remark, paid };
            }),
          }));
        },

        removeGuest: (id) => {
          set((state) => ({ guests: state.guests.filter((g) => g.id !== id) }));
        },

        toggleGuestPaid: (id) => {
          set((state) => ({
            guests: state.guests.map((guest) =>
              guest.id === id ? { ...guest, paid: !guest.paid } : guest
            ),
          }));
        },

        updateRates: (updates) => {
          set((state) => {
            const next: Rates = { ...state.rates };
            for (const key of Object.keys(DEFAULT_RATES) as (keyof Rates)[]) {
              if (key in updates) {
                const value = Number(updates[key]);
                if (Number.isFinite(value) && value >= 0) next[key] = value;
              }
            }
            return { rates: next };
          });
        },

        exportBackup: () => {
          const state = get();
          return {
            app: 'canteen-manager',
            schemaVersion: CURRENT_SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            rates: state.rates,
            students: state.students,
            records: state.records,
            payments: state.payments,
            guests: state.guests,
            lastActiveDate: state.lastActiveDate,
          };
        },

        importBackup: (payload) => {
          if (!payload || typeof payload !== 'object') {
            return { success: false, error: 'Invalid backup file.' };
          }
          const data = payload as Partial<BackupPayload>;
          if (data.app !== 'canteen-manager') {
            return { success: false, error: 'This is not a Canteen Manager backup file.' };
          }
          if (
            !Array.isArray(data.students) ||
            !data.records ||
            typeof data.records !== 'object'
          ) {
            return { success: false, error: 'Backup file is missing students or records.' };
          }
          set({
            schemaVersion: CURRENT_SCHEMA_VERSION,
            rates: normalizeRates(data.rates),
            students: data.students,
            records: data.records,
            payments:
              data.payments && typeof data.payments === 'object' ? data.payments : {},
            guests: Array.isArray(data.guests) ? data.guests : [],
            lastActiveDate: data.lastActiveDate || getTodayISODate(),
          });
          return { success: true };
        },

        clearAllData: () => {
          set({
            students: [],
            records: {},
            payments: {},
            guests: [],
            lastActiveDate: getTodayISODate(),
          });
        },
      };
    },
    {
      name: STORAGE_KEY,
      version: CURRENT_SCHEMA_VERSION,
      // shortcut: localStorage (~5 MB cap); move records to IndexedDB if multi-month data gets large.
    }
  )
);
