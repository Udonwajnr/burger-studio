import Link from "next/link";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-center font-display text-sm leading-none transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const variants = {
  solid: "border-crust bg-crust text-cream hover:border-char hover:bg-char",
  cheese: "border-cheese bg-cheese text-char hover:border-cream hover:bg-cream",
  outline: "border-crust bg-transparent text-crust hover:bg-crust hover:text-cream",
  outlineLight: "border-cream bg-transparent text-cream hover:bg-cream hover:text-crust",
};

export function Button({ href, variant = "solid", className = "", ...props }) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href) return <Link href={href} className={cls} {...props} />;
  return <button type="button" className={cls} {...props} />;
}
