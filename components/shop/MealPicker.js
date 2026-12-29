"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { money } from "@/lib/menu";
import { addLines } from "@/lib/store";
import { BurgerPhoto } from "./BurgerPhoto";
import { useShop } from "./ShopProvider";

const STEPS = [
  { kind: "burger", title: "Pick a burger" },
  { kind: "side", title: "Pick your chips" },
  { kind: "drink", title: "Pick a drink" },
];

/** Builds one or more meals. `start` picks items beforehand, as { drink: slug }. The saving itself is worked out in the bag, for any burger, chips and drink. */
export function MealPicker({ start = {} }) {
  const { burgers, sides, settings } = useShop();
  const [picked, setPicked] = useState(start);
  const [qty, setQty] = useState(1);

  const options = { burger: burgers.filter((b) => b.available) };
  for (const kind of ["side", "drink"]) options[kind] = sides.filter((s) => s.kind === kind && s.available);
  if (!settings.mealEnabled || !settings.mealOff || STEPS.some(({ kind }) => !options[kind].length)) return null;

  const meal = STEPS.map(({ kind }) => options[kind].find((o) => o.slug === picked[kind]) ?? options[kind][0]);
  const full = meal.reduce((sum, item) => sum + item.price, 0) * qty;
  const price = Math.max(0, full - settings.mealOff * qty);

  return (
    <section id="meal" aria-labelledby="meal-title" className="mt-3 scroll-mt-28 rounded-[2rem] bg-cheese p-6 md:mt-5 md:p-10 lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-12">
      <div>
        <h2 id="meal-title" className="display text-4xl text-crust md:text-6xl">Make it a meal</h2>
        <p className="mt-3 text-lg font-medium">Any burger, chips and a drink together. Save {money(settings.mealOff)} on every meal.</p>
        {STEPS.map(({ kind, title }) => (
          <fieldset key={kind} className="mt-7">
            <legend className="font-display text-lg text-crust">{title}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {options[kind].map((o) => (
                <label key={o.slug} className="flex min-h-14 cursor-pointer items-center gap-2 rounded-xl border-2 border-crust/30 py-1 pl-2 pr-4 font-semibold transition-colors has-checked:border-crust has-checked:bg-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
                  <input type="radio" name={`meal-${kind}`} checked={meal.includes(o)} onChange={() => setPicked((p) => ({ ...p, [kind]: o.slug }))} className="sr-only" />
                  <BurgerPhoto burger={o} sizes="48px" className="size-11 shrink-0" />
                  {o.name}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="mt-8 flex flex-col justify-between gap-6 rounded-3xl bg-crust p-6 text-cream md:p-8 lg:mt-0">
        <div>
          <h3 className="font-display text-2xl text-cheese">Your meal</h3>
          <ul className="mt-4 space-y-3">
            {meal.map((item) => (
              <li key={item.slug} className="flex justify-between gap-4 text-lg"><span className="font-semibold">{item.name}</span><span className="tabular-nums">{money(item.price)}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3 font-display text-4xl text-cheese">
            {money(price)}
            <s className="font-sans text-lg font-semibold text-cream"><span className="sr-only">Usually </span>{money(full)}</s>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="rounded-full bg-cream"><Stepper value={qty} min={1} max={10} onChange={setQty} label="Meals" /></div>
            <Button variant="cheese" className="flex-1 whitespace-nowrap" onClick={() => { addLines(meal.map(({ slug }) => ({ slug, qty }))); setQty(1); }}>
              Add {qty === 1 ? "meal" : `${qty} meals`} to bag
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
