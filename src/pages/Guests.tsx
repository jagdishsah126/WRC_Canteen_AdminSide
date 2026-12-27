import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Trash2,
  Pencil,
  CheckCircle2,
  Clock,
  X,
  Info,
} from 'lucide-react';
import { useCanteenStore } from '../store/canteenStore';
import { getTodayISODate, isoToBS } from '../utils/nepaliDate';
import { GuestEntry } from '../types/canteen';
import { ConfirmModal } from '../components/ConfirmModal';

export const GuestsPage: React.FC = () => {
  const { guests, rates, addGuest, updateGuest, removeGuest, toggleGuestPaid } = useCanteenStore();
  const todayISO = getTodayISODate();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayISO);
  const [meals, setMeals] = useState('1');
  const [rate, setRate] = useState(String(rates.guest));
  const [remark, setRemark] = useState('');
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GuestEntry | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDate(todayISO);
    setMeals('1');
    setRate(String(rates.guest));
    setRemark('');
    setPaid(false);
    setError(null);
  };

  const startEdit = (guest: GuestEntry) => {
    setEditingId(guest.id);
    setName(guest.name);
    setDate(guest.date);
    setMeals(String(guest.meals));
    setRate(String(guest.rate));
    setRemark(guest.remark);
    setPaid(guest.paid);
    setError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const mealsNum = Number(meals);
    const rateNum = Number(rate);
    if (!trimmedName) {
      setError('Guest name is required.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }
    if (!Number.isFinite(mealsNum) || mealsNum < 1 || !Number.isInteger(mealsNum)) {
      setError('Meals must be a whole number of at least 1.');
      return;
    }
    if (!Number.isFinite(rateNum) || rateNum < 0) {
      setError('Enter a valid rate.');
      return;
    }

    const payload = {
      name: trimmedName,
      date,
      meals: mealsNum,
      rate: rateNum,
      remark: remark.trim(),
      paid,
    };

    if (editingId) {
      updateGuest(editingId, payload);
      setNotice('Guest entry updated.');
    } else {
      addGuest(payload);
      setNotice('Guest entry added.');
    }
    resetForm();
  };

  const sortedGuests = useMemo(
    () =>
      [...guests].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      ),
    [guests]
  );

  const totals = useMemo(() => {
    let total = 0;
    let collected = 0;
    for (const guest of guests) {
      const amount = Math.max(0, guest.meals) * Math.max(0, guest.rate);
      total += amount;
      if (guest.paid) collected += amount;
    }
    return { total, collected, due: total - collected };
  }, [guests]);

  const previewTotal = Math.max(0, Number(meals) || 0) * Math.max(0, Number(rate) || 0);

  return (
    <div className="min-h-screen pb-28">
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Guests</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Guest food rate: Rs. {rates.guest} per meal (change in Settings)
          </p>
        </div>

        {/* Guest totals */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Total</div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
              Rs. {totals.total}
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

        {/* Add / Edit guest form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-1.5">
              <UserPlus className="w-4 h-4 text-amber-500" />
              <span>{editingId ? 'Edit Guest' : 'Add Guest'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="guest-name" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Guest Name
              </label>
              <input
                id="guest-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ram Bahadur"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label htmlFor="guest-date" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Date
              </label>
              <input
                id="guest-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="guest-meals" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Meals (qty)
              </label>
              <input
                id="guest-meals"
                type="number"
                min="1"
                step="1"
                value={meals}
                onChange={(e) => setMeals(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label htmlFor="guest-rate" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Rate per Meal (Rs.)
              </label>
              <input
                id="guest-rate"
                type="number"
                min="0"
                step="any"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="guest-remark" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Remark (optional)
            </label>
            <input
              id="guest-remark"
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="e.g. Relative visit, lunch + dinner"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center space-x-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={paid}
                onChange={(e) => setPaid(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
              <span>Paid</span>
            </label>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
              Total: Rs. {previewTotal}
            </span>
          </div>

          {error && (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition"
            >
              {editingId ? 'Save Guest' : 'Add Guest'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Guest entries */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Guest Entries ({sortedGuests.length})
          </h2>
          {sortedGuests.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No guest entries yet.
            </p>
          ) : (
            sortedGuests.map((guest) => {
              const amount = Math.max(0, guest.meals) * Math.max(0, guest.rate);
              const bs = isoToBS(guest.date);
              return (
                <div
                  key={guest.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {guest.name}
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        {bs.monthName} {bs.date}, {bs.year} • {guest.date}
                      </div>
                      {guest.remark && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Remark: {guest.remark}
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                        Rs. {amount}
                      </div>
                      <div className="text-[10.5px] text-slate-400">
                        {guest.meals} × Rs.{guest.rate}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleGuestPaid(guest.id)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-full inline-flex items-center gap-1 transition ${
                        guest.paid
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                      title="Tap to toggle Paid / Due"
                    >
                      {guest.paid ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Paid
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" /> Due
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(guest)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        aria-label={`Edit guest ${guest.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(guest)}
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                        aria-label={`Delete guest ${guest.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Guest Entry?"
        message={
          deleteTarget
            ? `Delete guest entry for ${deleteTarget.name} (${deleteTarget.date})?`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDanger
        onConfirm={() => {
          if (deleteTarget) removeGuest(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
