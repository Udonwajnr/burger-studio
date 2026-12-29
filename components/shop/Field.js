import { useId } from "react";

export function Field({ label, error, hint, multiline = false, className = "", ...props }) {
  const id = useId();
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      <Tag
        id={id}
        rows={multiline ? 3 : undefined}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-help` : undefined}
        className={`w-full rounded-lg border-2 bg-paper px-3.5 py-3 text-base focus:border-crust ${error ? "border-crust" : "border-crust/40"}`}
        {...props}
      />
      {(error || hint) && (
        <p id={`${id}-help`} className={`mt-1.5 text-sm ${error ? "font-bold text-crust" : ""}`}>{error || hint}</p>
      )}
    </div>
  );
}
