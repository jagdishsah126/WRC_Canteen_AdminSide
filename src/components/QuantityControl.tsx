import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantityControlProps {
  label: string;
  quantity: number;
  unitPrice: number;
  onSetQuantity: (val: number) => void;
}

export const QuantityControl: React.FC<QuantityControlProps> = ({
  label,
  quantity,
  unitPrice,
  onSetQuantity,
}) => {
  const cost = Math.max(0, quantity) * Math.max(0, unitPrice);
  const active = quantity > 0;

  return (
    <div
      className={`rounded-xl border px-2 py-1.5 transition ${
        active
          ? 'bg-amber-500/10 border-amber-500/30'
          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between text-[10.5px] leading-tight">
        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">{label}</span>
        <span className={active ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-slate-400'}>
          Rs.{cost}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSetQuantity(quantity - 1)}
          disabled={quantity <= 0}
          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center disabled:opacity-30 active:scale-90 transition"
          aria-label={`Decrease ${label}`}
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-bold text-slate-900 dark:text-white">{quantity}</span>
        <button
          type="button"
          onClick={() => onSetQuantity(quantity + 1)}
          className="w-7 h-7 rounded-lg bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center active:scale-90 transition"
          aria-label={`Increase ${label}`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
