"use client";

import { useState } from "react";
import Image from "next/image";
import { MotionConfig, Reorder, useDragControls } from "framer-motion";
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";
import { layerId, layerKeys } from "@/lib/menu";
import { BurgerStack } from "./BurgerStack";

const nameOf = (key) => INGREDIENTS[layerId(key)].name;

function Thumb({ id }) {
  const [w, h] = INGREDIENTS[id].px;
  return <Image src={ingredientSrc(id)} alt="" width={w} height={h} sizes="64px" draggable={false} className="h-9 w-14 object-contain" />;
}

function Bun({ id }) {
  return (
    <p className="flex min-h-12 items-center gap-3 pl-11 font-semibold">
      <Thumb id={id} />{INGREDIENTS[id].name}
    </p>
  );
}

function Arrow({ icon: Icon, label, off, onClick }) {
  return (
    // aria-disabled rather than disabled, so the keyboard doesn't lose its place at the top or bottom.
    <button type="button" aria-label={label} aria-disabled={off} onClick={off ? undefined : onClick} className="grid size-11 shrink-0 place-items-center rounded-full text-crust transition-colors hover:bg-crust/10 aria-disabled:opacity-25">
      <Icon size={19} strokeWidth={2.5} aria-hidden />
    </button>
  );
}

function Layer({ value, first, last, onMove, onRemove }) {
  const controls = useDragControls();
  const name = nameOf(value);
  return (
    <Reorder.Item value={value} dragListener={false} dragControls={controls} className="relative flex min-h-12 select-none items-center rounded-xl border-2 border-crust/20 bg-paper">
      <span onPointerDown={(e) => controls.start(e)} className="grid h-12 w-10 shrink-0 cursor-grab touch-none place-items-center text-crust/60 active:cursor-grabbing">
        <GripVertical size={20} aria-hidden />
      </span>
      <Thumb id={layerId(value)} />
      <span className="ml-3 min-w-0 flex-1 font-semibold">{name}</span>
      <Arrow icon={ArrowUp} label={`Move ${name} up`} off={first} onClick={() => onMove(-1)} />
      <Arrow icon={ArrowDown} label={`Move ${name} down`} off={last} onClick={() => onMove(1)} />
      {onRemove && <Arrow icon={X} label={`Remove ${name}`} onClick={onRemove} />}
    </Reorder.Item>
  );
}

/**
 * Lets a customer choose the order of the layers between the buns.
 * With `removable`, layers can be taken off too. `ids` runs bottom to top; the list shows them top to bottom, the way you'd look at a burger.
 */
export function StackEditor({ ids, custom, removable = false, onChange }) {
  // While dragging, repeated layers (two cheddars) must keep their own identity, so the keys live here.
  const [shown, setShown] = useState(() => layerKeys(ids).reverse());
  const [said, say] = useState("");
  const current = shown.map(layerId).join() === [...ids].reverse().join() ? shown : layerKeys(ids).reverse();
  const top = current[0];
  const bottom = current.at(-1);
  const fillings = current.slice(1, -1);

  function apply(next) {
    const keys = [top, ...next, bottom];
    setShown(keys);
    onChange(keys.map(layerId).reverse());
  }

  // Steps over neighbours of the same kind, since swapping two cheddars changes nothing.
  function target(from, by) {
    let to = from + by;
    while (fillings[to] && layerId(fillings[to]) === layerId(fillings[from])) to += by;
    return fillings[to] ? to : -1;
  }

  function move(from, by) {
    const to = target(from, by);
    const next = [...fillings];
    next.splice(to, 0, ...next.splice(from, 1));
    apply(next);
    say(`${nameOf(fillings[from])} is now ${to + 1} of ${fillings.length} between the buns.`);
  }

  return (
    <section aria-labelledby="stack-title" className="mt-10">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 id="stack-title" className="font-display text-xl text-crust">Stack it your way</h2>
        {custom && <button type="button" onClick={() => onChange(null)} className="min-h-11 font-semibold text-crust underline underline-offset-4">Use our order</button>}
      </div>
      <p>Drag a layer, or use the arrows. We&apos;ll build it in this order.</p>
      <div aria-hidden className="mt-4 flex h-56 items-center justify-center overflow-hidden rounded-xl bg-cheese [container-type:inline-size] lg:hidden">
        <BurgerStack ids={ids} maxHeight="11.5rem" maxWidth="56cqw" />
      </div>
      <div className="mt-4">
        <Bun id={layerId(top)} />
        <MotionConfig reducedMotion="user">
          <Reorder.Group axis="y" values={fillings} onReorder={apply} className="space-y-1.5">
            {fillings.map((key, i) => (
              <Layer key={key} value={key} first={target(i, -1) < 0} last={target(i, 1) < 0} onMove={(by) => move(i, by)} onRemove={removable ? () => apply(fillings.filter((k) => k !== key)) : undefined} />
            ))}
          </Reorder.Group>
        </MotionConfig>
        {!fillings.length && <p className="rounded-xl border-2 border-dashed border-crust/40 px-4 py-5 text-center font-semibold">Nothing between the buns yet.</p>}
        <Bun id={layerId(bottom)} />
      </div>
      <p role="status" className="sr-only">{said}</p>
    </section>
  );
}
