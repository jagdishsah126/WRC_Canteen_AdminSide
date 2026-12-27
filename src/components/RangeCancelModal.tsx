import React, { useEffect, useMemo, useState } from 'react';
import { X, CalendarX, AlertTriangle } from 'lucide-react';
import { CancelScope, Student } from '../types/canteen';
import { getDatesBetween, getTodayISODate, isoToBS } from '../utils/nepaliDate';

interface RangeCancelModalProps {
  isOpen: boolean;
  students: Student[];
  defaultStudentId: string | null;
  defaultDate: string;
  onClose: () => void;
  onConfirm: (studentIds: string[], fromDate: string, toDate: string, scope: CancelScope) => number;
}

const SCOPES: Array<{ id: CancelScope; label: string; hint: string }> = [
  { id: 'whole', label: 'Whole Day', hint: 'Morning, Dinner, extras & Additional all cleared' },
  { id: 'morning', label: 'Morning Only', hint: 'Only Morning Food marked skipped' },
  { id: 'dinner', label: 'Dinner Only', hint: 'Only Dinner marked skipped' },
];

export const RangeCancelModal: React.FC<RangeCancelModalProps> = ({
  isOpen,
  students,
  defaultStudentId,
  defaultDate,
  onClose,
  onConfirm,
}) => {
  const today = getTodayISODate();
  const [studentId, setStudentId] = useState<string>('all');
  const [fromDate, setFromDate] = useState(defaultDate);
  const [toDate, setToDate] = useState(defaultDate);
  const [scope, setScope] = useState<CancelScope>('whole');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStudentId(defaultStudentId || 'all');
    setFromDate(defaultDate);
    setToDate(defaultDate);
    setScope('whole');
    setError(null);
  }, [isOpen, defaultStudentId, defaultDate]);

  const sortedStudents = useMemo(
    () => [...students].sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })),
    [students]
  );

  if (!isOpen) return null;

  const rangeStart = fromDate < toDate ? fromDate : toDate;
  const rangeEnd = fromDate < toDate ? toDate : fromDate;
  const dates = rangeStart && rangeEnd ? getDatesBetween(rangeStart, rangeEnd) : [];
  const selectedStudent = sortedStudents.find((s) => s.id === studentId);
  const targetCount =
    studentId === 'all'
      ? sortedStudents.filter((s) => s.active).length
      : selectedStudent
        ? 1
        : 0;

  const handleConfirm = () => {
    if (!fromDate || !toDate) {
      setError('Choose both From and To dates.');
      return;
    }
    if (fromDate > toDate) {
      setError('From date must be before or equal to To date.');
      return;
    }
    if (fromDate > today || toDate > today) {
      setError('Future dates cannot be cancelled.');
      return;
    }
    if (dates.length > 366) {
      setError('Range is too long (max 366 days).');
      return;
    }
    const ids =
      studentId === 'all'
        ? sortedStudents.filter((s) => s.active).map((s) => s.id)
        : [studentId];
    if (ids.length === 0) {
      setError('No active students found.');
      return;
    }
    const changed = onConfirm(ids, fromDate, toDate, scope);
    if (changed <= 0) {
      setError('No matching student-days found in this range (check start dates).');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="range-cancel-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <CalendarX className="w-5 h-5" />
            </div>
            <div>
              <h3 id="range-cancel-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Cancel Meals (Single / Range)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Mark absent meals — they will not be charged.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="range-student" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Student
            </label>
            <select
              id="range-student"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All active students ({sortedStudents.filter((s) => s.active).length})</option>
              {sortedStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.rollNo} — {s.name}
                  {s.active ? '' : ' (inactive)'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="range-from" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                From Date
              </label>
              <input
                id="range-from"
                type="date"
                value={fromDate}
                max={today}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {fromDate && (
                <p className="text-[10px] text-slate-400 mt-1">{isoToBS(fromDate).formatted}</p>
              )}
            </div>
            <div>
              <label htmlFor="range-to" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                To Date
              </label>
              <input
                id="range-to"
                type="date"
                value={toDate}
                max={today}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {toDate && (
                <p className="text-[10px] text-slate-400 mt-1">{isoToBS(toDate).formatted}</p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              What to cancel
            </span>
            <div className="space-y-1.5">
              {SCOPES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setScope(option.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition ${
                    scope === option.id
                      ? 'border-rose-500 bg-rose-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                    {option.label}
                  </span>
                  <span className="text-[10.5px] text-slate-500 dark:text-slate-400">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
            {targetCount > 0 && dates.length > 0 ? (
              <span>
                {targetCount} student{targetCount > 1 ? 's' : ''} × {dates.length} day
                {dates.length > 1 ? 's' : ''} — applies from each student&apos;s start date up to today.
              </span>
            ) : (
              <span>Choose a student and a valid date range.</span>
            )}
          </div>

          {error && (
            <div className="flex items-start space-x-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400" role="alert">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-2.5 px-4 text-sm font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition"
          >
            Apply Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
