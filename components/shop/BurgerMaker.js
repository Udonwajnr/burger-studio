"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";
import { BUILD_SLUG, MAX_FILLINGS, PATTIES, buildPrice, buildProblem, money } from "@/lib/menu";
import { addToBag } from "@/lib/store";
import { BurgerStack } from "./BurgerStack";
import { useShop } from "./ShopProvider";
import { StackEditor } from "./StackEditor";

const BUNS = [
  { name: "Sesame bun", bottom: "bottom-bun", top: "top-bun" },
  { name: "Potato bun", bottom: "bottom-bun-plain", top: "top-bun-plain" },
];

function Thumb({ id }) {
  const [w, h] = INGREDIENTS[id].px;
  return <Image src={ingredientSrc(id)} alt="" width={w} height={h} sizes="64px" className="h-10 w-14 object-contain" />;
}

function AddLayers({ options, disabled, onAdd }) {
  return (
    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
      {options.map(({ id, price }) => (
        <li key={id}>
          <button type="button" disabled={disabled} onClick={() => onAdd(id)} className="flex min-h-14 w-full items-center gap-2 rounded-xl border-2 border-crust/25 bg-paper py-1 pl-2 pr-3 text-left font-semibold transition-colors hover:border-crust disabled:opacity-50">
            <Thumb id={id} />
            <span className="min-w-0 flex-1 leading-tight"><span className="sr-only">Add </span>{INGREDIENTS[id].name}</span>
            <span className="tabular-nums">+{money(price)}</span>
            <Plus size={18} strokeWidth={3} className="text-crust" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function BurgerMaker() {
  const shop = useShop();
  const [layers, setLayers] = useState(["bottom-bun", "top-bun"]);
  const [qty, setQty] = useState(1);
  const [problem, setProblem] = useState("");
  const [apart, setApart] = useState(false);
  const patties = useRef(null);

  const options = shop.extras.filter((e) => e.available);
  const isPatty = (e) => PATTIES.includes(e.id);
  const full = layers.length - 2 >= MAX_FILLINGS;
  const price = buildPrice(layers, shop);

  function change(next) {
    setLayers(next);
    if (!buildProblem(next)) setProblem("");
  }
  const add = (id) => change([...layers.slice(0, -1), id, layers.at(-1)]);

  function addBurger() {
    const found = buildProblem(layers);
    setProblem(found);
    if (found) {
      patties.current.scrollIntoView({ block: "center" });
      patties.current.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    addToBag(BUILD_SLUG, { stack: layers, qty });
    setLayers([layers[0], layers.at(-1)]);
    setQty(1);
  }

  return (
    <div className="lg:grid lg:grid-cols-[1.15fr_1fr]">
      <div className="bg-cheese lg:h-full">
        <div className="relative flex h-[62svh] items-center justify-center overflow-hidden pb-14 pt-16 [--apart:42svh] [--whole:32svh] [container-type:inline-size] lg:sticky lg:top-0 lg:h-svh lg:pb-0 lg:[--apart:70svh] lg:[--whole:62svh]">
          <BurgerStack ids={layers} apart={apart} maxHeight={apart ? "var(--apart)" : "var(--whole)"} maxWidth="62cqw" label={`Your burger, ${layers.length} layers`} />
          <Button variant="outline" onClick={() => setApart((a) => !a)} aria-pressed={apart} className="!absolute bottom-4 left-5 bg-cheese md:bottom-8 md:left-8">
            {apart ? "Put it back" : "Take it apart"}
          </Button>
        </div>
      </div>

      <div className="px-5 pb-10 pt-10 md:px-10 lg:px-14 lg:pt-36">
        <h1 className="display text-[clamp(2.5rem,11vw,4rem)] text-crust lg:text-[clamp(3rem,5.5vw,5.5rem)]">Build your own</h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">
          Start with a bun, then add layers in any order you like. {money(shop.settings.buildBase)} covers the bun and the cooking. Each layer adds its own price.
        </p>

        <fieldset className="mt-9">
          <legend className="font-display text-xl text-crust">Pick a bun</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {BUNS.map((b) => (
              <label key={b.top} className="flex min-h-14 cursor-pointer items-center gap-2 rounded-xl border-2 border-crust/25 py-1 pl-2 pr-4 font-semibold transition-colors has-checked:border-crust has-checked:bg-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
                <input type="radio" name="bun" checked={layers.at(-1) === b.top} onChange={() => change([b.bottom, ...layers.slice(1, -1), b.top])} className="size-5 accent-crust" />
                <Thumb id={b.top} />{b.name}
              </label>
            ))}
          </div>
        </fieldset>

        <section ref={patties} aria-labelledby="patty-title" className={`-mx-3 mt-7 rounded-2xl border-2 p-3 transition-colors ${problem ? "border-crust bg-cheese/40" : "border-transparent"}`}>
          <h2 id="patty-title" className="font-display text-xl text-crust">Add a patty</h2>
          <p className="mt-1">You need at least one.</p>
          <AddLayers options={options.filter(isPatty)} disabled={full} onAdd={add} />
          <p role="alert" className="font-bold text-crust">{problem && <span className="block pt-3">{problem}</span>}</p>
        </section>

        <section aria-labelledby="layers-title" className="mt-7">
          <h2 id="layers-title" className="font-display text-xl text-crust">Pile on the rest</h2>
          <p className="mt-1">{full ? `That's ${MAX_FILLINGS} layers, as high as we can stack it.` : "Tap as many as you like. New layers go on top."}</p>
          <AddLayers options={options.filter((e) => !isPatty(e))} disabled={full} onAdd={add} />
        </section>

        <StackEditor ids={layers} removable onChange={change} />

        <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex items-center gap-3 bg-cream px-5 py-4 md:-mx-10 md:px-10 lg:-mx-14 lg:px-14">
          <Stepper value={qty} min={1} onChange={setQty} label="Your own burger" />
          <Button onClick={addBurger} className="min-w-0 flex-1 max-[374px]:px-3">Add to bag, {money(price * qty)}</Button>
        </div>
      </div>
    </div>
  );
}
