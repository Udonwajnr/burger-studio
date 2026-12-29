import { Minus, Plus } from "lucide-react";

const btn =
  "grid size-11 place-items-center rounded-full transition-colors hover:bg-crust hover:text-cream disabled:pointer-events-none disabled:opacity-30";

export function Stepper({ value, onChange, min = 0, max = 20, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border-2 border-crust text-crust">
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer: ${label}`}>
        <Minus size={16} strokeWidth={3} aria-hidden />
      </button>
      <span className="min-w-6 text-center font-bold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More: ${label}`}>
        <Plus size={16} strokeWidth={3} aria-hidden />
      </button>
    </div>
  );
}
