import Link from "next/link";
import { statusLabel } from "@/lib/order";

const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border-2 px-4 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";
const variants = {
  solid: "border-crust bg-crust text-cream hover:border-char hover:bg-char",
  outline: "border-crust/30 text-crust hover:border-crust",
  plain: "border-transparent text-crust hover:bg-crust/10",
};

export function Btn({ href, variant = "solid", className = "", ...props }) {
  const cls = `${btn} ${variants[variant]} ${className}`;
  return href ? <Link href={href} className={cls} {...props} /> : <button type="button" className={cls} {...props} />;
}

export const inputClass = "min-h-11 w-full rounded-lg border-2 border-crust/25 bg-cream/40 px-3 py-2 focus:border-crust";

export function Labelled({ label, hint, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm">{hint}</span>}
    </label>
  );
}

export function PageHead({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <h1 className="font-display text-3xl leading-tight text-crust">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function Panel({ title, action, className = "", children }) {
  return (
    <section className={`min-w-0 rounded-xl bg-paper p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-crust">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const pills = {
  new: "border-cheese bg-cheese text-char",
  cooking: "border-crust bg-crust text-cream",
  ready: "border-leaf bg-leaf text-char",
  done: "border-crust/25",
  cancelled: "border-crust/25 line-through",
};

export function StatusPill({ status, method }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border-2 px-2.5 py-0.5 text-sm font-semibold ${pills[status]}`}>
      {statusLabel(status, method)}
    </span>
  );
}

export function SampleTag() {
  return <span className="rounded border border-crust/40 px-1.5 text-xs font-semibold">Sample</span>;
}

/** Result line under a form. */
export function FormStatus({ state, savedText = "Saved" }) {
  return (
    <p role="status" className={`min-h-6 font-semibold ${state?.error ? "text-crust" : ""}`}>
      {state?.error ?? (state?.saved ? savedText : "")}
    </p>
  );
}
