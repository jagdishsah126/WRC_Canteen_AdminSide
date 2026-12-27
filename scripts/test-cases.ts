import assert from 'node:assert/strict';
import {
  applyCancelScope,
  calculateDayCost,
  createDefaultDayRecord,
  aggregateStudentMonth,
  getPaymentStatus,
  isDayFullySkipped,
  DEFAULT_RATES,
  normalizeRates,
} from '../src/utils/billing';
import {
  getDatesBetween,
  getISOWeekday,
  getISODatesForBSMonth,
  isoToBS,
} from '../src/utils/nepaliDate';
import { Student } from '../src/types/canteen';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`✗ ${name}`);
    console.error(error);
  }
}

const vegStudent: Student = {
  id: 'stu_veg',
  name: 'Veg Student',
  rollNo: '101',
  type: 'veg',
  startDate: '2026-12-01',
  active: true,
  createdAt: '2026-12-01T00:00:00.000Z',
};

const nonVegStudent: Student = {
  ...vegStudent,
  id: 'stu_nonveg',
  name: 'Non-Veg Student',
  rollNo: '102',
  type: 'nonveg',
};

// 2026-12-28 is Monday, 2026-12-30 Wednesday, 2027-01-02 Saturday, 2026-12-29 Tuesday.
const MONDAY = '2026-12-28';
const TUESDAY = '2026-12-29';
const WEDNESDAY = '2026-12-30';
const SATURDAY = '2027-01-02';

test('weekday helper returns correct weekday', () => {
  assert.equal(getISOWeekday(MONDAY), 1);
  assert.equal(getISOWeekday(TUESDAY), 2);
  assert.equal(getISOWeekday(WEDNESDAY), 3);
  assert.equal(getISOWeekday(SATURDAY), 6);
});

test('Monday default: only morning+dinner auto-marked; paneer, masu and egg stay 0', () => {
  for (const student of [vegStudent, nonVegStudent]) {
    const record = createDefaultDayRecord(student, MONDAY, DEFAULT_RATES);
    assert.equal(record.morningFood.eaten, true);
    assert.equal(record.morningFood.price, 72);
    assert.equal(record.dinner.eaten, true);
    assert.equal(record.dinner.price, 72);
    assert.equal(record.paneer.quantity, 0);
    assert.equal(record.paneer.unitPrice, 75);
    assert.equal(record.masu.quantity, 0);
    assert.equal(record.masu.unitPrice, 75);
    assert.equal(record.egg.quantity, 0);
    assert.equal(record.egg.unitPrice, 30);
    assert.equal(record.additional.length, 0);
  }
});

test('Wednesday & Saturday: paneer and masu never auto-marked for veg or non-veg', () => {
  for (const date of [WEDNESDAY, SATURDAY]) {
    for (const student of [vegStudent, nonVegStudent]) {
      const record = createDefaultDayRecord(student, date, DEFAULT_RATES);
      assert.equal(record.morningFood.eaten, true);
      assert.equal(record.dinner.eaten, true);
      assert.equal(record.paneer.quantity, 0);
      assert.equal(record.masu.quantity, 0);
      assert.equal(record.egg.quantity, 0);
    }
  }
});

test('Tuesday: no paneer or masu auto-marked', () => {
  const record = createDefaultDayRecord(nonVegStudent, TUESDAY, DEFAULT_RATES);
  assert.equal(record.paneer.quantity, 0);
  assert.equal(record.masu.quantity, 0);
  assert.equal(record.egg.quantity, 0);
});

test('calculateDayCost sums meals, extras and multiple additional items', () => {
  const base = createDefaultDayRecord(nonVegStudent, MONDAY, DEFAULT_RATES);
  const record = {
    ...base,
    morningFood: { ...base.morningFood, eaten: false },
    paneer: { quantity: 1, unitPrice: 75 },
    egg: { quantity: 2, unitPrice: 30 },
    additional: [
      { id: 'a1', remark: 'Extra rice', price: 15 },
      { id: 'a2', remark: 'Curd', price: 25 },
    ],
  };
  const cost = calculateDayCost(record);
  assert.equal(cost.morningFoodCost, 0);
  assert.equal(cost.dinnerCost, 72);
  assert.equal(cost.paneerCost, 75);
  assert.equal(cost.masuCost, 0);
  assert.equal(cost.eggCost, 60);
  assert.equal(cost.additionalCost, 40);
  assert.equal(cost.totalCost, 247);
});

test('whole-day cancel clears meals, extras and additional to Rs. 0', () => {
  const base = createDefaultDayRecord(nonVegStudent, MONDAY, DEFAULT_RATES);
  const withExtras = {
    ...base,
    paneer: { quantity: 1, unitPrice: 75 },
    masu: { quantity: 1, unitPrice: 75 },
    egg: { quantity: 1, unitPrice: 30 },
    additional: [{ id: 'a1', remark: 'Curd', price: 20 }],
  };
  const cancelled = applyCancelScope(withExtras, 'whole');
  assert.equal(calculateDayCost(cancelled).totalCost, 0);
  assert.equal(isDayFullySkipped(cancelled), true);
  assert.equal(cancelled.paneer.quantity, 0);
  assert.equal(cancelled.masu.quantity, 0);
  assert.equal(cancelled.additional.length, 0);
});

test('single meal cancel only clears that meal; day is not fully skipped', () => {
  const base = createDefaultDayRecord(nonVegStudent, MONDAY, DEFAULT_RATES);
  const morningCancelled = applyCancelScope(base, 'morning');
  assert.equal(morningCancelled.morningFood.eaten, false);
  assert.equal(morningCancelled.dinner.eaten, true);
  assert.equal(isDayFullySkipped(morningCancelled), false);
  const dinnerCancelled = applyCancelScope(base, 'dinner');
  assert.equal(dinnerCancelled.morningFood.eaten, true);
  assert.equal(dinnerCancelled.dinner.eaten, false);
});

test('aggregateStudentMonth totals days, items and additional', () => {
  const monday = {
    ...createDefaultDayRecord(nonVegStudent, MONDAY, DEFAULT_RATES),
    paneer: { quantity: 1, unitPrice: 75 },
    masu: { quantity: 1, unitPrice: 75 },
  };
  const tuesday = {
    ...createDefaultDayRecord(nonVegStudent, TUESDAY, DEFAULT_RATES),
    morningFood: { eaten: false, price: 72 },
    egg: { quantity: 1, unitPrice: 30 },
    additional: [{ id: 'a1', remark: 'Snack', price: 10 }],
  };
  const summary = aggregateStudentMonth([tuesday, monday]);
  assert.equal(summary.totalDays, 2);
  assert.equal(summary.dailyBreakdowns[0].date, MONDAY); // sorted ascending
  assert.equal(summary.morningFoodDays, 1);
  assert.equal(summary.morningFoodCost, 72);
  assert.equal(summary.dinnerDays, 2);
  assert.equal(summary.dinnerCost, 144);
  assert.equal(summary.paneerQuantity, 1);
  assert.equal(summary.paneerCost, 75);
  assert.equal(summary.masuQuantity, 1);
  assert.equal(summary.masuCost, 75);
  assert.equal(summary.eggQuantity, 1);
  assert.equal(summary.eggCost, 30);
  assert.equal(summary.additionalTotal, 10);
  assert.equal(summary.additionalEntries, 1);
  assert.equal(summary.totalAmount, 72 + 144 + 75 + 75 + 30 + 10);
});

test('payment status: due / partial / paid / no bill', () => {
  assert.deepEqual(getPaymentStatus(500, 0), { status: 'due', due: 500 });
  assert.deepEqual(getPaymentStatus(500, 200), { status: 'partial', due: 300 });
  assert.deepEqual(getPaymentStatus(500, 500), { status: 'paid', due: 0 });
  assert.deepEqual(getPaymentStatus(500, 600), { status: 'paid', due: 0 });
  assert.deepEqual(getPaymentStatus(0, 0), { status: 'paid', due: 0 });
});

test('normalizeRates keeps valid numbers and falls back for invalid ones', () => {
  const rates = normalizeRates({ morningFood: 80, guest: 90, paneer: -5, masu: NaN });
  assert.equal(rates.morningFood, 80);
  assert.equal(rates.guest, 90);
  assert.equal(rates.paneer, DEFAULT_RATES.paneer);
  assert.equal(rates.masu, DEFAULT_RATES.masu);
});

test('date range generator includes both ends', () => {
  const dates = getDatesBetween(MONDAY, SATURDAY);
  assert.equal(dates.length, 6);
  assert.equal(dates[0], MONDAY);
  assert.equal(dates[dates.length - 1], SATURDAY);
});

test('BS calendar conversion and month date list remain valid', () => {
  const bs = isoToBS('2026-12-27');
  assert.equal(bs.year, 2083);
  assert.equal(bs.monthIndex, 8); // Poush
  const dates = getISODatesForBSMonth(2083, 8);
  assert.ok(dates.length >= 29);
  const first = isoToBS(dates[0]);
  assert.equal(first.year, 2083);
  assert.equal(first.monthIndex, 8);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
