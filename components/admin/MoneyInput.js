"use client";

import { inputClass } from "./ui";

export const toDollars = (cents) => (cents / 100).toFixed(2);

/** "11.5" -> 1150. Anything that isn't an amount becomes NaN, which the server rejects. */
export const toCents = (value) => (/^\d+(\.\d{1,2})?$/.test(value.trim()) ? Math.round(Number(value) * 100) : NaN);

export function MoneyInput({ value, onChange, className = "", ...props }) {
  return (
    <span className={`relative block ${className}`}>
      <span className="absolute left-3 top-1/2 -translate-y-1/2" aria-hidden>$</span>
      <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} pl-7 tabular-nums`} {...props} />
    </span>
  );
}
