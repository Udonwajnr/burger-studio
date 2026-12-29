"use client";

import { useState } from "react";
import { MenuPanel } from "./MenuPanel";
import { SideCard } from "./SideCard";

const TONES = ["cheese", "paper", "leaf", "cheese"];
const has = (id) => (b) => b.layers.includes(id);
const meatFree = (b) => !["patty", "chicken", "bacon"].some((id) => b.layers.includes(id));

const FILTERS = [
  { id: "all", name: "Everything", burgers: () => true, sides: () => true },
  { id: "beef", name: "Beef", burgers: has("patty") },
  { id: "chicken", name: "Chicken", burgers: has("chicken") },
  { id: "meat-free", name: "Meat-free burgers", burgers: meatFree },
  { id: "side", name: "Chips", sides: (s) => s.kind === "side" },
  { id: "drink", name: "Drinks", sides: (s) => s.kind === "drink" },
];

/** The menu with its filter. `children` (build your own, meals) only shows with everything. */
export function MenuBrowser({ burgers, sides, children }) {
  const [picked, setPicked] = useState("all");
  const lists = FILTERS.map((f) => ({ ...f, burgers: f.burgers ? burgers.filter(f.burgers) : [], sides: f.sides ? sides.filter(f.sides) : [] }))
    .filter((f) => f.burgers.length || f.sides.length);
  const now = lists.find((f) => f.id === picked) ?? lists[0];
  if (!now) return null;
  const all = now.id === "all";
  const count = now.burgers.length + now.sides.length;

  // One big panel leads the full menu. In both cases an odd one out fills its row.
  const wide = (i) => (all ? i === 0 || (i === now.burgers.length - 1 && i % 2 === 1) : i === now.burgers.length - 1 && i % 2 === 0);

  return (
    <>
      <div role="group" aria-label="Filter the menu" className="mb-5 flex flex-wrap gap-2 px-2 md:mb-7 md:px-3">
        {lists.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === now.id}
            onClick={() => setPicked(f.id)}
            className="min-h-11 rounded-full border-2 border-crust px-4 md:min-h-12 md:px-5 font-semibold text-crust transition-colors hover:bg-crust/10 aria-pressed:bg-crust aria-pressed:text-cream"
          >
            {f.name}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{all ? "" : `${now.name}: ${count} on the menu`}</p>

      {now.burgers.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          {now.burgers.map((b, i) => (
            <MenuPanel key={b.slug} burger={b} tone={all ? (i ? TONES[(i - 1) % 4] : "crust") : TONES[i % 4]} wide={wide(i)} className={wide(i) ? "md:col-span-2" : ""} />
          ))}
        </div>
      )}
      {all && children}
      {[["side", "Chips"], ["drink", "Drinks"]].map(([kind, title]) => {
        const items = now.sides.filter((s) => s.kind === kind);
        return items.length > 0 && (
          <section key={kind} id={kind === "side" ? "chips" : "drinks"} aria-label={title} className={`scroll-mt-28 ${all ? "pt-16 md:pt-24" : "pt-3"}`}>
            <h2 className="display mb-6 px-2 text-4xl text-crust md:px-3 md:text-6xl">{title}</h2>
            <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{items.map((s) => <SideCard key={s.slug} item={s} />)}</div>
          </section>
        );
      })}
    </>
  );
}
