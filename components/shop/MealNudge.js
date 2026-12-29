"use client";

import { Plus } from "lucide-react";
import { money } from "@/lib/menu";
import { countKinds } from "@/lib/order";
import { addToBag } from "@/lib/store";
import { useBag, useShop } from "./ShopProvider";

/** Shows what's missing from a meal deal, with one-tap buttons to add it. */
export function MealNudge() {
  const { lines } = useBag();
  const { sides, settings } = useShop();
  const { burger, side, drink } = countKinds(lines);
  if (!settings.mealEnabled || !settings.mealOff || !burger) return null;

  const missing = [side < burger && "side", drink < burger && "drink"].filter(Boolean);
  const options = sides.filter((s) => s.available && missing.includes(s.kind));
  // Only promise the saving if everything still needed can be bought.
  if (!missing.length || !missing.every((kind) => options.some((s) => s.kind === kind))) return null;

  const need = missing.length === 2 ? "chips and a drink" : missing[0] === "side" ? "chips" : "a drink";
  return (
    <li className="py-5">
      <p className="font-semibold">Add {need} to make it a meal and save {money(settings.mealOff)}.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((s) => (
          <button key={s.slug} type="button" onClick={() => addToBag(s.slug)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-crust/40 bg-paper px-4 text-sm font-semibold text-crust transition-colors hover:border-crust hover:bg-crust hover:text-cream">
            <Plus size={15} strokeWidth={3} aria-hidden /><span className="sr-only">Add </span>{s.name} {money(s.price)}
          </button>
        ))}
      </div>
    </li>
  );
}
