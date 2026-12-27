import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, Utensils } from 'lucide-react';
import { AdditionalItem } from '../types/canteen';
import { isoToBS } from '../utils/nepaliDate';

interface AdditionalModalProps {
  isOpen: boolean;
  studentName: string;
  date: string;
  items: AdditionalItem[];
  onClose: () => void;
  onAdd: (remark: string, price: number) => boolean;
  onRemove: (itemId: string) => void;
}

export const AdditionalModal: React.FC<AdditionalModalProps> = ({
  isOpen,
  studentName,
  date,
  items,
  onClose,
  onAdd,
  onRemove,
}) => {
  const [remark, setRemark] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setRemark('');
    setPrice('');
    setError(null);
  }, [isOpen, date, studentName]);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = remark.trim();
    const amount = Number(price);
    if (!trimmed) {
      setError('Remark is required.');
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      setError('Enter a valid price.');
      return;
    }
    if (!onAdd(trimmed, amount)) {
      setError('Could not add item.');
      return;
    }
    setRemark('');
    setPrice('');
    setError(null);
  };

  const total = items.reduce((sum, item) => sum + Math.max(0, item.price), 0);
  const bs = isoToBS(date);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="additional-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 id="additional-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Additional — {studentName}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {bs.formatted} • {date}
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

        {items.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">No additional items for this day.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{item.remark}</span>
                  <span className="ml-2 font-bold text-amber-600 dark:text-amber-400">Rs. {item.price}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="p-1.5 text-rose-500 hover:text-rose-600 rounded-lg"
                  aria-label={`Remove ${item.remark}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <div className="text-right text-xs font-bold text-slate-700 dark:text-slate-200">
              Additional Total: Rs. {total}
            </div>
          </div>
        )}

        <form onSubmit={handleAdd} className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Add Additional Item
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-2">
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Remark (e.g. extra rice)"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="number"
              min="0"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price Rs."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          {error && <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold flex items-center justify-center space-x-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </form>
      </div>
    </div>
  );
};
