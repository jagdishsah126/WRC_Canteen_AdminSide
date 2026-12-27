import React, { useRef, useState } from 'react';
import {
  Save,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  Moon,
  Sun,
  Database,
  Info,
} from 'lucide-react';
import { useCanteenStore } from '../store/canteenStore';
import { DEFAULT_RATES } from '../utils/billing';
import { getTodayISODate } from '../utils/nepaliDate';
import { Rates } from '../types/canteen';
import { ConfirmModal } from '../components/ConfirmModal';

interface SettingsPageProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const RATE_FIELDS: Array<{ key: keyof Rates; label: string; hint: string }> = [
  { key: 'morningFood', label: 'Morning Food', hint: 'Auto-marked daily' },
  { key: 'dinner', label: 'Dinner', hint: 'Auto-marked daily' },
  { key: 'paneer', label: 'Paneer', hint: 'Auto-marked Monday' },
  { key: 'masu', label: 'Masu', hint: 'Auto Wed & Sat (Non-Veg)' },
  { key: 'egg', label: 'Egg / Omelette', hint: 'Manual — any day' },
  { key: 'guest', label: 'Guest Food', hint: 'Default guest rate per meal' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  isDarkMode,
  onToggleDarkMode,
}) => {
  const {
    rates,
    students,
    records,
    guests,
    updateRates,
    exportBackup,
    importBackup,
    clearAllData,
  } = useCanteenStore();

  const [rateInputs, setRateInputs] = useState<Record<keyof Rates, string>>(() => ({
    morningFood: String(rates.morningFood),
    dinner: String(rates.dinner),
    paneer: String(rates.paneer),
    masu: String(rates.masu),
    egg: String(rates.egg),
    guest: String(rates.guest),
  }));
  const [rateMsg, setRateMsg] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<unknown | null>(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed: Partial<Rates> = {};
    for (const field of RATE_FIELDS) {
      const value = Number(rateInputs[field.key]);
      if (!Number.isFinite(value) || value < 0) {
        setRateError(`Enter a valid rate for ${field.label}.`);
        setRateMsg(null);
        return;
      }
      parsed[field.key] = value;
    }
    updateRates(parsed);
    setRateError(null);
    setRateMsg('Rates saved. Existing day records keep their recorded prices.');
  };

  const handleResetRates = () => {
    const next: Record<keyof Rates, string> = {
      morningFood: String(DEFAULT_RATES.morningFood),
      dinner: String(DEFAULT_RATES.dinner),
      paneer: String(DEFAULT_RATES.paneer),
      masu: String(DEFAULT_RATES.masu),
      egg: String(DEFAULT_RATES.egg),
      guest: String(DEFAULT_RATES.guest),
    };
    setRateInputs(next);
    updateRates({ ...DEFAULT_RATES });
    setRateError(null);
    setRateMsg('Rates reset to defaults. Existing day records keep their recorded prices.');
  };

  const handleExportBackup = () => {
    const data = exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `canteen-backup-${getTodayISODate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupError(null);
    setBackupMsg('Backup file downloaded successfully.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || ''));
        setPendingImport(parsed);
        setBackupError(null);
      } catch {
        setPendingImport(null);
        setBackupError('Invalid backup file — could not parse JSON.');
        setBackupMsg(null);
      }
    };
    reader.onerror = () => {
      setPendingImport(null);
      setBackupError('Could not read the selected file.');
      setBackupMsg(null);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    const result = importBackup(pendingImport);
    setPendingImport(null);
    if (result.success) {
      // Refresh rate inputs to imported rates.
      const state = useCanteenStore.getState().rates;
      setRateInputs({
        morningFood: String(state.morningFood),
        dinner: String(state.dinner),
        paneer: String(state.paneer),
        masu: String(state.masu),
        egg: String(state.egg),
        guest: String(state.guest),
      });
      setBackupError(null);
      setBackupMsg('Backup restored successfully.');
    } else {
      setBackupMsg(null);
      setBackupError(result.error || 'Import failed.');
    }
  };

  const recordCount = Object.keys(records).length;

  return (
    <div className="min-h-screen pb-28">
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Rates, appearance, backup and data — stored only on this device
          </p>
        </div>

        {/* Rates */}
        <form
          onSubmit={handleSaveRates}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Meal Rates (Rs.)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RATE_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`rate-${field.key}`}
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  {field.label}
                  <span className="ml-1.5 font-normal text-slate-400">({field.hint})</span>
                </label>
                <input
                  id={`rate-${field.key}`}
                  type="number"
                  min="0"
                  step="any"
                  value={rateInputs[field.key]}
                  onChange={(e) =>
                    setRateInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ))}
          </div>
          <p className="text-[10.5px] text-slate-400 dark:text-slate-500">
            New rates apply to days recorded after saving. Already-recorded days keep their old
            prices.
          </p>
          {rateError && (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{rateError}</p>
          )}
          {rateMsg && (
            <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{rateMsg}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <Save className="w-4 h-4" />
              <span>Save Rates</span>
            </button>
            <button
              type="button"
              onClick={handleResetRates}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Default Rates</span>
            </button>
          </div>
        </form>

        {/* Appearance */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between"
          >
            <span className="flex items-center space-x-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isDarkMode ? (
                <Moon className="w-4 h-4 text-amber-500" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span>Dark Mode</span>
            </span>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                isDarkMode ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  isDarkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Backup */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-1.5">
            <Database className="w-4 h-4 text-amber-500" />
            <span>Backup &amp; Restore</span>
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Export a JSON backup regularly. Restoring replaces all current students, records,
            payments, guests and rates.
          </p>
          {backupError && (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{backupError}</p>
          )}
          {backupMsg && (
            <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{backupMsg}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition"
            >
              <Upload className="w-4 h-4" />
              <span>Import Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Danger zone */}
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            Clear All Data
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Removes all students, daily records, payments and guests. Meal rates are kept. Export a
            backup first — this cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center space-x-1.5 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Data</span>
          </button>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-start space-x-2">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            This app is fully offline and single-device. Data stays in this browser&apos;s storage
            ({students.length} students, {recordCount} daily records, {guests.length} guest entries).
          </span>
        </div>
      </main>

      <ConfirmModal
        isOpen={Boolean(pendingImport)}
        title="Restore Backup?"
        message="This will replace all current students, daily records, payments, guests and rates with the backup file. Current data will be overwritten."
        confirmLabel="Restore"
        cancelLabel="Cancel"
        isDanger
        onConfirm={handleConfirmImport}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear All Data?"
        message={`This will permanently remove ${students.length} students, ${recordCount} daily records and ${guests.length} guest entries. Meal rates will be kept.`}
        confirmLabel="Clear Everything"
        cancelLabel="Cancel"
        isDanger
        onConfirm={() => {
          clearAllData();
          setShowClearModal(false);
          setBackupError(null);
          setBackupMsg('All students, records, payments and guests cleared. Rates kept.');
        }}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
};
