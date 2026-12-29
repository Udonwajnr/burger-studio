"use client";

import { useOptimistic, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { moveBurger, setAvailable } from "@/app/(admin)/admin/actions";
import { Btn } from "./ui";

export function Switch({ checked, onChange, children }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-crust/30 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-paper after:transition-transform peer-checked:bg-crust peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2" />
      {children}
    </label>
  );
}

export function AvailableSwitch({ slug, name, available }) {
  const [shown, show] = useOptimistic(available);
  const [, start] = useTransition();
  return (
    <Switch checked={shown} onChange={(on) => start(async () => { show(on); await setAvailable(slug, on); })}>
      <span className="w-20">{shown ? "On sale" : "Sold out"}<span className="sr-only">: {name}</span></span>
    </Switch>
  );
}

export function MoveButtons({ slug, name, first, last }) {
  const [pending, start] = useTransition();
  const move = (by) => start(() => moveBurger(slug, by));
  return (
    <div className="flex">
      <Btn variant="plain" className="!px-2.5" disabled={first || pending} onClick={() => move(-1)} aria-label={`Move ${name} up`}><ArrowUp size={20} aria-hidden /></Btn>
      <Btn variant="plain" className="!px-2.5" disabled={last || pending} onClick={() => move(1)} aria-label={`Move ${name} down`}><ArrowDown size={20} aria-hidden /></Btn>
    </div>
  );
}
