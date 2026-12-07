"use client";

import { Minus, Plus } from "lucide-react";

export function QtyStepper({
  value,
  onChange,
  min = 0,
  max = 10,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  const btn =
    "inline-flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-60 disabled:opacity-30";
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label={label}>
      <button type="button" className={btn} aria-label="Azalt" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus size={14} />
      </button>
      <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} aria-label="Artır" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={14} />
      </button>
    </div>
  );
}
