import React, { useEffect, useState } from 'react';
import { X, User } from 'lucide-react';
import { Student, StudentType } from '../types/canteen';
import { ActionResult } from '../store/canteenStore';

export interface StudentFormValues {
  name: string;
  rollNo: string;
  type: StudentType;
  startDate: string;
  active: boolean;
}

interface StudentModalProps {
  isOpen: boolean;
  student: Student | null;
  defaultStartDate: string;
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => ActionResult;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  student,
  defaultStartDate,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [type, setType] = useState<StudentType>('veg');
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(student?.name || '');
    setRollNo(student?.rollNo || '');
    setType(student?.type || 'veg');
    setStartDate(student?.startDate || defaultStartDate);
    setActive(student?.active ?? true);
    setError(null);
  }, [isOpen, student, defaultStartDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onSubmit({ name, rollNo, type, startDate, active });
    if (!result.success) {
      setError(result.error || 'Could not save student.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <h3 id="student-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {student ? 'Edit Student' : 'Add Student'}
            </h3>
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
            <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Name
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jagdish Sah"
              autoFocus
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label htmlFor="student-roll" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Roll No
            </label>
            <input
              id="student-roll"
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="e.g. 214"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Food Type
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('veg')}
                className={`py-2 rounded-xl text-sm font-semibold border transition ${
                  type === 'veg'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                Veg
              </button>
              <button
                type="button"
                onClick={() => setType('nonveg')}
                className={`py-2 rounded-xl text-sm font-semibold border transition ${
                  type === 'nonveg'
                    ? 'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                Non-Veg
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="student-start" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Start Date (when meals start)
            </label>
            <input
              id="student-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {student && (
            <label className="flex items-center space-x-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
              <span>Active (shows in daily register)</span>
            </label>
          )}
        </div>

        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 p-3 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
          <strong>Auto-marked from start date:</strong> Morning + Dinner daily, Paneer every Monday,
          and Masu on Wednesday &amp; Saturday for Non-Veg. Egg and Additional are added manually.
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center space-x-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 text-sm font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition"
          >
            {student ? 'Save Changes' : 'Add Student'}
          </button>
        </div>
      </form>
    </div>
  );
};
