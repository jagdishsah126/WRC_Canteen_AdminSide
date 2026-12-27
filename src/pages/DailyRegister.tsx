import React, { useEffect, useMemo, useState } from 'react';
import {
  Sun,
  Moon,
  Check,
  X,
  Ban,
  RotateCcw,
  CalendarX,
  Utensils,
  CalendarClock,
  Info,
  Search,
} from 'lucide-react';
import { useCanteenStore, recordKey } from '../store/canteenStore';
import { calculateDayCost, createDefaultDayRecord, isDayFullySkipped } from '../utils/billing';
import {
  getTodayISODate,
  offsetISODate,
} from '../utils/nepaliDate';
import { DateHeader } from '../components/DateHeader';
import { QuantityControl } from '../components/QuantityControl';
import { AdditionalModal } from '../components/AdditionalModal';
import { RangeCancelModal } from '../components/RangeCancelModal';
import { CancelScope, StudentDayRecord } from '../types/canteen';

interface DailyRegisterProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  focusStudentId?: string | null;
  onGoToBills?: () => void;
}

interface MealChipProps {
  label: string;
  eaten: boolean;
  price: number;
  icon: React.ReactNode;
  onToggle: () => void;
}

const MealChip: React.FC<MealChipProps> = ({ label, eaten, price, icon, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={eaten}
    className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition active:scale-95 ${
      eaten
        ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-200'
        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
    }`}
  >
    {icon}
    <span>{label}</span>
    <span className={eaten ? 'text-amber-600 dark:text-amber-400' : 'line-through'}>
      {eaten ? `Rs.${price}` : 'Skipped'}
    </span>
    {eaten ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <X className="w-3.5 h-3.5" />}
  </button>
);

export const DailyRegister: React.FC<DailyRegisterProps> = ({
  currentDate,
  onDateChange,
  focusStudentId,
  onGoToBills,
}) => {
  const {
    students,
    records,
    rates,
    ensureRecordsForDate,
    setMealEaten,
    setExtraQuantity,
    cancelWholeDay,
    restoreDayDefaults,
    addAdditional,
    removeAdditional,
    cancelRange,
  } = useCanteenStore();

  const [additionalTarget, setAdditionalTarget] = useState<{ studentId: string; date: string } | null>(null);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeStudentId, setRangeStudentId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const today = getTodayISODate();
  const isFutureOrInvalid = currentDate > today;

  useEffect(() => {
    if (!isFutureOrInvalid) ensureRecordsForDate(currentDate);
  }, [currentDate, ensureRecordsForDate, students, isFutureOrInvalid]);

  useEffect(() => {
    setNotice(null);
  }, [currentDate]);

  useEffect(() => {
    if (!focusStudentId) return;
    const el = document.getElementById(`student-row-${focusStudentId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [focusStudentId, currentDate]);

  const activeStudents = useMemo(
    () =>
      students
        .filter((s) => s.active && s.startDate <= currentDate)
        .sort(
          (a, b) =>
            a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }) ||
            a.name.localeCompare(b.name)
        ),
    [students, currentDate]
  );

  const visibleStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return activeStudents;
    return activeStudents.filter(
      (s) => s.name.toLowerCase().includes(query) || s.rollNo.toLowerCase().includes(query)
    );
  }, [activeStudents, search]);

  const getRecord = (studentId: string): StudentDayRecord | undefined => {
    return records[recordKey(studentId, currentDate)];
  };

  const summary = useMemo(() => {
    let morning = 0;
    let dinner = 0;
    let paneer = 0;
    let masu = 0;
    let egg = 0;
    let total = 0;
    for (const student of activeStudents) {
      const record =
        records[recordKey(student.id, currentDate)] ||
        createDefaultDayRecord(student, currentDate, rates);
      const cost = calculateDayCost(record);
      if (record.morningFood.eaten) morning += 1;
      if (record.dinner.eaten) dinner += 1;
      paneer += record.paneer.quantity;
      masu += record.masu.quantity;
      egg += record.egg.quantity;
      total += cost.totalCost;
    }
    return { morning, dinner, paneer, masu, egg, total };
  }, [activeStudents, records, currentDate, rates]);

  const additionalStudent = additionalTarget
    ? students.find((s) => s.id === additionalTarget.studentId)
    : null;
  const additionalItems = additionalTarget
    ? records[recordKey(additionalTarget.studentId, additionalTarget.date)]?.additional || []
    : [];

  const handleCancelRange = (
    studentIds: string[],
    fromDate: string,
    toDate: string,
    scope: CancelScope
  ) => {
    const changed = cancelRange(studentIds, fromDate, toDate, scope);
    if (changed > 0) {
      const label = scope === 'whole' ? 'whole day' : scope;
      setNotice(
        `Cancelled ${label} for ${changed} student-day${changed > 1 ? 's' : ''}.`
      );
    }
    return changed;
  };

  const openRangeFor = (studentId: string | null) => {
    setRangeStudentId(studentId);
    setRangeOpen(true);
  };

  return (
    <div className="min-h-screen pb-28">
      <DateHeader
        currentDate={currentDate}
        onPrevDay={() => onDateChange(offsetISODate(currentDate, -1))}
        onNextDay={() => {
          if (currentDate < today) onDateChange(offsetISODate(currentDate, 1));
        }}
        onToday={() => onDateChange(today)}
      />

      <main className="max-w-2xl mx-auto px-4 py-3 space-y-3">
        {/* Day summary + range action */}
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
              <CalendarClock className="w-4 h-4 text-amber-500" />
              <span>Day Summary</span>
            </div>
            <button
              type="button"
              onClick={() => openRangeFor(null)}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-500/30 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800 flex items-center space-x-1 transition active:scale-95"
            >
              <CalendarX className="w-3.5 h-3.5" />
              <span>Cancel Range</span>
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Students</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{activeStudents.length}</div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Morning</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{summary.morning}</div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Dinner</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{summary.dinner}</div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Paneer</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{summary.paneer}</div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Masu</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{summary.masu}</div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 py-1.5">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Egg</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{summary.egg}</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10.5px] text-amber-800/80 dark:text-amber-200/80">
              Auto: Morning + Dinner daily • Paneer Mon • Masu Wed &amp; Sat (Non-Veg)
            </span>
            <span className="font-bold text-amber-900 dark:text-amber-100 shrink-0 ml-2">
              Total: Rs. {summary.total}
            </span>
          </div>
        </div>

        {notice && (
          <div className="flex items-start justify-between gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
            <div className="flex items-center space-x-1.5">
              <Info className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeStudents.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students by name or roll no"
              aria-label="Search daily register students"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        )}

        {visibleStudents.length === 0 ? (
          <div className="p-6 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {students.length === 0
                ? 'No students added yet'
                : activeStudents.length > 0
                  ? 'No students match your search'
                  : 'No active students for this date'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {students.length === 0
                ? 'Add students with their name, roll no, food type and start date.'
                : activeStudents.length > 0
                  ? 'Try a different name or roll no.'
                  : 'Check the start date or add/activate students.'}
            </p>
            {onGoToBills && students.length === 0 && (
              <button
                type="button"
                onClick={onGoToBills}
                className="mt-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
              >
                Go to Students &amp; Bills
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {visibleStudents.map((student) => {
              const record =
                getRecord(student.id) ||
                createDefaultDayRecord(student, currentDate, rates);
              const cost = calculateDayCost(record);
              const skipped = isDayFullySkipped(record);
              const isFocused = focusStudentId === student.id;

              return (
                <div
                  key={student.id}
                  id={`student-row-${student.id}`}
                  className={`rounded-2xl border p-3 space-y-2.5 transition ${
                    isFocused
                      ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-50/60 dark:bg-amber-950/20'
                      : skipped
                        ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-80'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex items-center flex-wrap gap-1.5">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {student.name}
                      </h3>
                      <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        #{student.rollNo}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          student.type === 'veg'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {student.type === 'veg' ? 'Veg' : 'Non-Veg'}
                      </span>
                      {skipped && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          Day Skipped
                        </span>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-extrabold ${
                          cost.totalCost > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-400'
                        }`}
                      >
                        Rs. {cost.totalCost}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <MealChip
                      label="Morning"
                      eaten={record.morningFood.eaten}
                      price={record.morningFood.price}
                      icon={<Sun className="w-3.5 h-3.5" />}
                      onToggle={() =>
                        setMealEaten(student.id, currentDate, 'morningFood', !record.morningFood.eaten)
                      }
                    />
                    <MealChip
                      label="Dinner"
                      eaten={record.dinner.eaten}
                      price={record.dinner.price}
                      icon={<Moon className="w-3.5 h-3.5" />}
                      onToggle={() =>
                        setMealEaten(student.id, currentDate, 'dinner', !record.dinner.eaten)
                      }
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <QuantityControl
                      label="Paneer"
                      quantity={record.paneer.quantity}
                      unitPrice={record.paneer.unitPrice}
                      onSetQuantity={(q) => setExtraQuantity(student.id, currentDate, 'paneer', q)}
                    />
                    <QuantityControl
                      label="Masu"
                      quantity={record.masu.quantity}
                      unitPrice={record.masu.unitPrice}
                      onSetQuantity={(q) => setExtraQuantity(student.id, currentDate, 'masu', q)}
                    />
                    <QuantityControl
                      label="Egg"
                      quantity={record.egg.quantity}
                      unitPrice={record.egg.unitPrice}
                      onSetQuantity={(q) => setExtraQuantity(student.id, currentDate, 'egg', q)}
                    />
                  </div>

                  {record.additional.length > 0 && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-2.5 py-1.5 flex flex-wrap gap-x-2 gap-y-0.5">
                      {record.additional.map((item) => (
                        <span key={item.id}>
                          {item.remark} <strong>Rs.{item.price}</strong>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        setAdditionalTarget({ studentId: student.id, date: currentDate })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center space-x-1 transition"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Additional</span>
                      {record.additional.length > 0 && (
                        <span className="px-1.5 rounded-full bg-amber-500 text-white text-[10px]">
                          {record.additional.length}
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openRangeFor(student.id)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-1 transition"
                        title="Cancel a date range for this student"
                      >
                        <CalendarX className="w-3.5 h-3.5" />
                        <span>Range</span>
                      </button>
                      {skipped ? (
                        <button
                          type="button"
                          onClick={() => restoreDayDefaults(student.id, currentDate)}
                          className="px-2 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 flex items-center space-x-1 transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore Day</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => cancelWholeDay(student.id, currentDate)}
                          className="px-2 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 flex items-center space-x-1 transition"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel Day</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {visibleStudents.length > 0 && (
          <p className="text-[10.5px] text-center text-slate-400 dark:text-slate-500 px-2">
            Tap a meal chip to skip/restore that meal. Use Cancel Range for single, whole-day or
            date-range absences.
          </p>
        )}
      </main>

      <AdditionalModal
        isOpen={Boolean(additionalTarget)}
        studentName={additionalStudent?.name || 'Student'}
        date={additionalTarget?.date || currentDate}
        items={additionalItems}
        onClose={() => setAdditionalTarget(null)}
        onAdd={(remark, price) =>
          additionalTarget
            ? addAdditional(additionalTarget.studentId, additionalTarget.date, remark, price)
            : false
        }
        onRemove={(itemId) => {
          if (additionalTarget) {
            removeAdditional(additionalTarget.studentId, additionalTarget.date, itemId);
          }
        }}
      />

      <RangeCancelModal
        isOpen={rangeOpen}
        students={students}
        defaultStudentId={rangeStudentId}
        defaultDate={currentDate}
        onClose={() => setRangeOpen(false)}
        onConfirm={handleCancelRange}
      />
    </div>
  );
};
