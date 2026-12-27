import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  UserPlus,
  Pencil,
  Trash2,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  Search,
  Wallet,
  Users,
} from 'lucide-react';
import { paymentKey, useCanteenStore } from '../store/canteenStore';
import { StudentFormValues } from '../components/StudentModal';
import {
  aggregateStudentMonth,
  getPaymentStatus,
  MonthlyStudentSummary,
  PaymentStatusInfo,
} from '../utils/billing';
import {
  getBSMonthKey,
  getISODatesForBSMonth,
  getTodayISODate,
  isoToBS,
  NEPALI_MONTH_NAMES_EN,
} from '../utils/nepaliDate';
import { PaymentStatus, Student, StudentDayRecord } from '../types/canteen';
import { StudentModal } from '../components/StudentModal';
import { ConfirmModal } from '../components/ConfirmModal';

interface StudentsBillsProps {
  onEditDate: (isoDate: string, studentId: string) => void;
}

const StatusBadge: React.FC<{ status: PaymentStatus; total: number }> = ({ status, total }) => {
  if (total <= 0) {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
        No Bill
      </span>
    );
  }
  if (status === 'paid') {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
        <CheckCircle2 className="w-3 h-3" /> Paid
      </span>
    );
  }
  if (status === 'partial') {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
        <Clock className="w-3 h-3" /> Partial
      </span>
    );
  }
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 inline-flex items-center gap-1">
      <AlertTriangle className="w-3 h-3" /> Due
    </span>
  );
};

const BreakdownRow: React.FC<{ label: string; detail: string; amount: number }> = ({
  label,
  detail,
  amount,
}) => (
  <div className="py-2 flex items-center justify-between">
    <div>
      <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{label}</div>
      <div className="text-[11px] text-slate-400 dark:text-slate-500">{detail}</div>
    </div>
    <div className="font-bold text-sm text-slate-900 dark:text-slate-100">Rs. {amount}</div>
  </div>
);

const DayTag: React.FC<{ active: boolean; children: React.ReactNode }> = ({
  active,
  children,
}) => (
  <span
    className={`px-1.5 py-0.5 rounded-md font-medium ${
      active
        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 line-through'
    }`}
  >
    {children}
  </span>
);

export const StudentsBillsPage: React.FC<StudentsBillsProps> = ({ onEditDate }) => {
  const {
    students,
    records,
    payments,
    addStudent,
    updateStudent,
    removeStudent,
    setPayment,
  } = useCanteenStore();

  const todayISO = getTodayISODate();
  const todayBS = useMemo(() => isoToBS(todayISO), [todayISO]);
  const [selectedYear, setSelectedYear] = useState(todayBS.year);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(todayBS.monthIndex);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentModalStudent, setStudentModalStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(todayISO);
  const [paymentMsg, setPaymentMsg] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const monthName = NEPALI_MONTH_NAMES_EN[selectedMonthIndex];
  const monthKey = getBSMonthKey(selectedYear, selectedMonthIndex);
  const isAtCurrentMonth =
    selectedYear === todayBS.year && selectedMonthIndex === todayBS.monthIndex;

  const monthDates = useMemo(
    () => getISODatesForBSMonth(selectedYear, selectedMonthIndex),
    [selectedYear, selectedMonthIndex]
  );
  const monthDateSet = useMemo(() => new Set(monthDates), [monthDates]);
  const monthLastDate = monthDates.length > 0 ? monthDates[monthDates.length - 1] : null;

  const studentMonthRecords = useMemo(() => {
    const map: Record<string, StudentDayRecord[]> = {};
    for (const record of Object.values(records)) {
      if (!monthDateSet.has(record.date)) continue;
      if (!map[record.studentId]) map[record.studentId] = [];
      map[record.studentId].push(record);
    }
    return map;
  }, [records, monthDateSet]);

  const monthStudents = useMemo(() => {
    if (!monthLastDate) return [];
    const query = search.trim().toLowerCase();
    return students
      .filter((student) => student.startDate <= monthLastDate)
      .filter(
        (student) =>
          !query ||
          student.name.toLowerCase().includes(query) ||
          student.rollNo.toLowerCase().includes(query)
      )
      .sort(
        (a, b) =>
          a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }) ||
          a.name.localeCompare(b.name)
      );
  }, [students, monthLastDate, search]);

  const rows = useMemo(() => {
    return monthStudents.map((student) => {
      const summary = aggregateStudentMonth(studentMonthRecords[student.id] || []);
      const paid = payments[paymentKey(student.id, monthKey)]?.amountPaid || 0;
      const statusInfo = getPaymentStatus(summary.totalAmount, paid);
      return { student, summary, paid, statusInfo };
    });
  }, [monthStudents, studentMonthRecords, payments, monthKey]);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, row) => ({
        billed: acc.billed + row.summary.totalAmount,
        collected: acc.collected + row.paid,
        due: acc.due + row.statusInfo.due,
      }),
      { billed: 0, collected: 0, due: 0 }
    );
  }, [rows]);

  const selectedStudent = selectedStudentId
    ? students.find((student) => student.id === selectedStudentId) || null
    : null;

  const selectedSummary: MonthlyStudentSummary | null = useMemo(() => {
    if (!selectedStudent) return null;
    return aggregateStudentMonth(studentMonthRecords[selectedStudent.id] || []);
  }, [selectedStudent, studentMonthRecords]);

  const selectedPaymentRecord = selectedStudent
    ? payments[paymentKey(selectedStudent.id, monthKey)]
    : undefined;
  const selectedPaid = selectedPaymentRecord?.amountPaid || 0;
  const selectedStatus: PaymentStatusInfo = getPaymentStatus(
    selectedSummary?.totalAmount || 0,
    selectedPaid
  );

  useEffect(() => {
    if (!selectedStudent) return;
    setPaymentAmount(selectedPaid > 0 ? String(selectedPaid) : '');
    setPaymentDate(selectedPaymentRecord?.paidAt || todayISO);
    setPaymentMsg(null);
    setPaymentError(null);
    // Reset editor only when switching student or month.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStudentId, selectedYear, selectedMonthIndex]);

  const handlePrevMonth = () => {
    if (selectedMonthIndex === 0) {
      setSelectedYear((prev) => prev - 1);
      setSelectedMonthIndex(11);
    } else {
      setSelectedMonthIndex((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (isAtCurrentMonth) return;
    if (selectedMonthIndex === 11) {
      setSelectedYear((prev) => prev + 1);
      setSelectedMonthIndex(0);
    } else {
      setSelectedMonthIndex((prev) => prev + 1);
    }
  };

  const handleStudentSubmit = (values: StudentFormValues) => {
    if (studentModalStudent) {
      return updateStudent(studentModalStudent.id, values);
    }
    return addStudent(values);
  };

  const handleSavePayment = () => {
    if (!selectedStudent || !selectedSummary) return;
    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      setPaymentError('Enter a valid paid amount.');
      setPaymentMsg(null);
      return;
    }
    setPayment(selectedStudent.id, monthKey, amount, paymentDate || todayISO);
    setPaymentError(null);
    setPaymentMsg(
      amount > 0
        ? 'Payment saved.'
        : 'Payment cleared — bill marked Due.'
    );
  };

  const handleMarkFullPaid = () => {
    if (!selectedStudent || !selectedSummary) return;
    const total = selectedSummary.totalAmount;
    setPayment(selectedStudent.id, monthKey, total, todayISO);
    setPaymentAmount(String(total));
    setPaymentDate(todayISO);
    setPaymentError(null);
    setPaymentMsg('Marked as fully paid.');
  };

  const handleClearPayment = () => {
    if (!selectedStudent) return;
    setPayment(selectedStudent.id, monthKey, 0);
    setPaymentAmount('');
    setPaymentError(null);
    setPaymentMsg('Payment cleared — bill marked Due.');
  };

  const monthNav = (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex items-center justify-between shadow-sm">
      <button
        type="button"
        onClick={handlePrevMonth}
        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition active:scale-95"
        aria-label="Previous month"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="text-center">
        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center justify-center space-x-1.5">
          <Calendar className="w-4 h-4 text-amber-500" />
          <span>
            {monthName} {selectedYear}
          </span>
        </h2>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {monthLastDate ? `BS Month • ${monthDates.length} days` : 'Month outside calendar range'}
        </p>
      </div>
      <button
        type="button"
        onClick={handleNextMonth}
        disabled={isAtCurrentMonth}
        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Next month"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );

  const modals = (
    <>
      <StudentModal
        isOpen={studentModalOpen}
        student={studentModalStudent}
        defaultStartDate={todayISO}
        onClose={() => setStudentModalOpen(false)}
        onSubmit={handleStudentSubmit}
      />
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student?"
        message={
          deleteTarget
            ? `Delete ${deleteTarget.name} (#${deleteTarget.rollNo})? All their daily records and payments will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDanger
        onConfirm={() => {
          if (deleteTarget) {
            removeStudent(deleteTarget.id);
            if (selectedStudentId === deleteTarget.id) setSelectedStudentId(null);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );

  // -------------------- Student Bill Detail --------------------
  if (selectedStudent && selectedSummary) {
    const student = selectedStudent;
    return (
      <div className="min-h-screen pb-28">
        <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
          <button
            type="button"
            onClick={() => setSelectedStudentId(null)}
            className="flex items-center space-x-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Students</span>
          </button>

          {/* Student header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <h1 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {student.name}
                  </h1>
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
                  {!student.active && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Started: {student.startDate} ({isoToBS(student.startDate).formatted})
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStudentModalStudent(student);
                    setStudentModalOpen(true);
                  }}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Edit student"
                  aria-label="Edit student"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(student)}
                  className="p-2 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title="Delete student"
                  aria-label="Delete student"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {monthNav}

          {/* Monthly bill card */}
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 text-white shadow-lg shadow-amber-500/20">
            <div className="flex items-center justify-between text-amber-100 text-[11px] uppercase tracking-wider font-semibold">
              <span>Monthly Bill</span>
              <span>
                {monthName} {selectedYear}
              </span>
            </div>
            <div className="mt-1.5 flex items-end justify-between gap-2">
              <div className="text-3xl font-extrabold tracking-tight">
                Rs. {selectedSummary.totalAmount}
              </div>
              <StatusBadge status={selectedStatus.status} total={selectedSummary.totalAmount} />
            </div>
            <div className="mt-3 pt-3 border-t border-amber-400/40 grid grid-cols-3 gap-2 text-[11px] text-amber-100">
              <div>
                <div className="opacity-80">Days</div>
                <div className="font-bold text-white">{selectedSummary.totalDays}</div>
              </div>
              <div>
                <div className="opacity-80">Paid</div>
                <div className="font-bold text-white">Rs. {selectedPaid}</div>
              </div>
              <div>
                <div className="opacity-80">Due</div>
                <div className="font-bold text-white">Rs. {selectedStatus.due}</div>
              </div>
            </div>
          </div>

          {/* Payment editor */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-1.5">
                <Wallet className="w-4 h-4 text-amber-500" />
                <span>Payment</span>
              </h2>
              <StatusBadge status={selectedStatus.status} total={selectedSummary.totalAmount} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor="payment-amount" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Amount Paid (Rs.)
                </label>
                <input
                  id="payment-amount"
                  type="number"
                  min="0"
                  step="any"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label htmlFor="payment-date" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Paid Date
                </label>
                <input
                  id="payment-date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSavePayment}
                className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
              >
                Save Payment
              </button>
              <button
                type="button"
                onClick={handleMarkFullPaid}
                disabled={selectedSummary.totalAmount <= 0}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Full Paid
              </button>
              <button
                type="button"
                onClick={handleClearPayment}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Clear Payment
              </button>
            </div>
            {paymentError && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{paymentError}</p>
            )}
            {paymentMsg && (
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{paymentMsg}</p>
            )}
          </div>

          {/* Bill breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Bill Breakdown
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <BreakdownRow
                label="Morning Food"
                detail={`${selectedSummary.morningFoodDays} days eaten`}
                amount={selectedSummary.morningFoodCost}
              />
              <BreakdownRow
                label="Dinner"
                detail={`${selectedSummary.dinnerDays} days eaten`}
                amount={selectedSummary.dinnerCost}
              />
              <BreakdownRow
                label="Paneer"
                detail={`${selectedSummary.paneerQuantity} pieces`}
                amount={selectedSummary.paneerCost}
              />
              <BreakdownRow
                label="Masu"
                detail={`${selectedSummary.masuQuantity} pieces`}
                amount={selectedSummary.masuCost}
              />
              <BreakdownRow
                label="Egg"
                detail={`${selectedSummary.eggQuantity} pieces`}
                amount={selectedSummary.eggCost}
              />
              <BreakdownRow
                label="Additional"
                detail={`${selectedSummary.additionalEntries} entries`}
                amount={selectedSummary.additionalTotal}
              />
            </div>
            <div className="pt-2 mt-1 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Total</span>
              <span className="text-base font-extrabold text-amber-600 dark:text-amber-400">
                Rs. {selectedSummary.totalAmount}
              </span>
            </div>
          </div>

          {/* Daily breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Daily Records ({selectedSummary.dailyBreakdowns.length})
              </h2>
              <span className="text-[10.5px] text-slate-400">Tap Edit day to fix an entry</span>
            </div>

            {selectedSummary.dailyBreakdowns.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                No meal records for {monthName} {selectedYear}.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedSummary.dailyBreakdowns.map(({ date, record, breakdown }) => {
                  const bs = isoToBS(date);
                  return (
                    <div
                      key={date}
                      className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {bs.monthName} {bs.date}, {bs.year}
                          </div>
                          <div className="text-[10.5px] text-slate-400">
                            {bs.dayName} • {date}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                            Rs. {breakdown.totalCost}
                          </span>
                          <button
                            type="button"
                            onClick={() => onEditDate(date, student.id)}
                            className="px-2 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-[10.5px] font-semibold text-amber-700 dark:text-amber-300 flex items-center space-x-1 transition"
                          >
                            <span>Edit day</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                        <DayTag active={record.morningFood.eaten}>
                          Morning {record.morningFood.eaten ? `Rs.${record.morningFood.price}` : 'Skipped'}
                        </DayTag>
                        <DayTag active={record.dinner.eaten}>
                          Dinner {record.dinner.eaten ? `Rs.${record.dinner.price}` : 'Skipped'}
                        </DayTag>
                        <DayTag active={record.paneer.quantity > 0}>
                          Paneer ×{record.paneer.quantity}
                          {record.paneer.quantity > 0 ? ` Rs.${breakdown.paneerCost}` : ''}
                        </DayTag>
                        <DayTag active={record.masu.quantity > 0}>
                          Masu ×{record.masu.quantity}
                          {record.masu.quantity > 0 ? ` Rs.${breakdown.masuCost}` : ''}
                        </DayTag>
                        <DayTag active={record.egg.quantity > 0}>
                          Egg ×{record.egg.quantity}
                          {record.egg.quantity > 0 ? ` Rs.${breakdown.eggCost}` : ''}
                        </DayTag>
                      </div>

                      {record.additional.length > 0 && (
                        <div className="text-[10.5px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-2 py-1.5 space-y-0.5">
                          {record.additional.map((item) => (
                            <div key={item.id}>
                              + {item.remark} — Rs. {item.price}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
        {modals}
      </div>
    );
  }

  // -------------------- Students & Bills List --------------------
  return (
    <div className="min-h-screen pb-28">
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Students &amp; Bills
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Monthly bill, paid/due status and daily records
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStudentModalStudent(null);
              setStudentModalOpen(true);
            }}
            className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>

        {monthNav}

        {/* Month totals */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Billed</div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
              Rs. {totals.billed}
            </div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Collected</div>
            <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              Rs. {totals.collected}
            </div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Due</div>
            <div className="text-base font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
              Rs. {totals.due}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or roll no"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {!monthLastDate ? (
          <div className="p-6 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This month is outside the supported Nepali calendar range. Go back to a nearby month.
            </p>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-6 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
            {students.length === 0 ? (
              <>
                <Users className="w-6 h-6 text-amber-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No students added yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add a student with name, roll no, food type and start date. Meals are auto-marked
                  from the start date.
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No students match this month/search.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map(({ student, summary, paid, statusInfo }) => (
              <button
                key={student.id}
                type="button"
                onClick={() => setSelectedStudentId(student.id)}
                className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 hover:border-amber-400/60 hover:bg-amber-50/30 dark:hover:bg-slate-800/40 transition flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {student.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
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
                    {!student.active && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{summary.totalDays} days recorded</span>
                    {paid > 0 && <span>• Paid Rs. {paid}</span>}
                    {statusInfo.due > 0 && summary.totalAmount > 0 && (
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">
                        • Due Rs. {statusInfo.due}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 flex items-center gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Rs. {summary.totalAmount}
                    </div>
                    <div className="mt-0.5 flex justify-end">
                      <StatusBadge status={statusInfo.status} total={summary.totalAmount} />
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
      {modals}
    </div>
  );
};
