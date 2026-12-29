"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { money } from "@/lib/menu";
import { addToBag } from "@/lib/store";
import { BurgerPhoto } from "./BurgerPhoto";
import { MealPicker } from "./MealPicker";
import { SideCard } from "./SideCard";

/** The page for a drink or chips: the photo, how many, and the meal deal with it already picked. */
export function SideDetail({ item, others }) {
  const [qty, setQty] = useState(1);
  const drink = item.kind === "drink";

  function add() {
    addToBag(item.slug, { qty });
    setQty(1);
  }

  return (
    <>
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[1.15fr_1fr]">
        <div className={`flex h-[62svh] items-center justify-center px-6 pb-8 pt-24 lg:h-svh lg:pb-12 lg:pt-28 ${drink ? "bg-leaf" : "bg-cheese"}`}>
          <BurgerPhoto burger={item} alt={item.photo ? item.name : ""} loading="eager" sizes="(min-width: 1024px) 50vw, 90vw" className="h-full w-full max-w-2xl" />
        </div>
        <div className="flex flex-col justify-center px-5 py-10 md:px-10 lg:px-14 lg:pt-32">
          <Link href="/menu" className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-crust underline underline-offset-4">
            <ArrowLeft size={18} strokeWidth={2.5} aria-hidden />Our menu
          </Link>
          <h1 className="display mt-4 text-[clamp(2.25rem,11.5vw,4rem)] text-crust lg:text-[clamp(3rem,5.5vw,5.5rem)]">{item.name}</h1>
          <p className="mt-4 font-display text-2xl text-crust">{money(item.price)}</p>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">{item.description || item.summary}</p>
          <div className="mt-8 flex items-center gap-3">
            <Stepper value={qty} min={1} onChange={setQty} label={item.name} />
            <Button onClick={add} disabled={!item.available} className="min-w-0 max-w-sm flex-1 max-[374px]:px-3">
              {item.available ? `Add to bag, ${money(item.price * qty)}` : "Sold out today"}
            </Button>
          </div>
        </div>
      </div>
      <div className="px-3 pb-24 pt-3 md:px-5 md:pt-5">
        {item.available && <MealPicker start={{ [item.kind]: item.slug }} />}
        {others.length > 0 && (
          <section aria-labelledby="others-title" className="pt-16 md:pt-24">
            <h2 id="others-title" className="display mb-6 px-2 text-4xl text-crust md:px-3 md:text-6xl">{drink ? "More drinks" : "More on the side"}</h2>
            <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{others.map((s) => <SideCard key={s.slug} item={s} />)}</div>
          </section>
        )}
      </div>
    </>
  );
}
