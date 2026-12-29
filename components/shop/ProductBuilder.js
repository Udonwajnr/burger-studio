"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";
import { MAX_EXTRA, customLayers, fitBuild, money, removableIn, unitPrice } from "@/lib/menu";
import { addToBag, saveBuild, useStore } from "@/lib/store";
import { BurgerStack } from "./BurgerStack";
import { useShop } from "./ShopProvider";
import { StackEditor } from "./StackEditor";

const OURS = { removed: [], extras: {}, stack: null };
const isOurs = ({ removed, extras, stack }) => !removed.length && !Object.keys(extras).length && !stack;

function Thumb({ id }) {
  const [w, h] = INGREDIENTS[id].px;
  return <Image src={ingredientSrc(id)} alt="" width={w} height={h} sizes="64px" className="h-10 w-14 object-contain" />;
}

export function ProductBuilder({ burger }) {
  const shop = useShop();
  const available = shop.extras.filter((e) => e.available);
  const saved = useStore().builds[burger.slug];
  // `mine` keeps the customer's version while they look at ours.
  const [picked, setPicked] = useState(OURS);
  const [mine, setMine] = useState(null);
  const [justSaved, setJustSaved] = useState(false);
  const [qty, setQty] = useState(1);
  const [apart, setApart] = useState(false);

  // "Take it apart" links point at the burger panel. Show the whole burger for a moment, then split it.
  // The burger is part of the name because Next keeps recent pages around, hidden, and ids must stay unique.
  const splitId = `split-${burger.slug}`;
  useEffect(() => {
    if (window.location.hash !== `#${splitId}`) return;
    // Next doesn't always scroll here after a trip back to the home page.
    window.scrollTo({ top: 0, behavior: "instant" });
    const later = setTimeout(() => setApart(true), 600);
    return () => clearTimeout(later);
  }, [splitId]);

  const build = fitBuild(burger, shop.extras, picked);
  const { removed, extras, stack } = build;
  const ours = isOurs(build);
  const theirs = mine ?? saved;
  const ids = customLayers(burger, removed, extras, stack);
  const price = unitPrice(burger, extras, shop.extras) * qty;

  function change(patch) {
    // The raw `stack` is kept, so a layer that's taken off and put back returns to the same place.
    const next = { ...picked, ...patch };
    setPicked(next);
    setJustSaved(false);
    if (!isOurs(fitBuild(burger, shop.extras, next))) setMine(next);
  }
  const toggle = (id) => change({ removed: removed.includes(id) ? removed.filter((x) => x !== id) : [...removed, id] });
  const show = (version) => {
    setPicked(version);
    setJustSaved(false);
  };

  function add() {
    addToBag(burger.slug, { ...build, qty });
    show(OURS);
    setQty(1);
  }

  return (
    <div className="lg:grid lg:grid-cols-[1.15fr_1fr]">
      <div id={splitId} className="bg-cheese lg:h-full">
        <div className="relative flex h-[72svh] items-center justify-center overflow-hidden pb-14 pt-16 [--apart:49svh] [--whole:42svh] [container-type:inline-size] lg:sticky lg:pb-0 lg:[--apart:70svh] lg:[--whole:52svh] lg:top-0 lg:h-svh">
          <BurgerStack ids={ids} apart={apart} maxHeight={apart ? "var(--apart)" : "var(--whole)"} maxWidth="68cqw" label={`${burger.name}, built from ${ids.length} layers`} />
          <Button variant="outline" onClick={() => setApart((a) => !a)} aria-pressed={apart} className="!absolute bottom-5 left-5 bg-cheese md:bottom-8 md:left-8">
            {apart ? "Put it back" : "Take it apart"}
          </Button>
        </div>
      </div>

      <div className="px-5 pb-10 pt-10 md:px-10 lg:px-14 lg:pt-36">
        <h1 className="display text-[clamp(2.25rem,11.5vw,4rem)] lg:text-[clamp(3rem,6vw,6rem)] text-crust">{burger.name}</h1>
        <p className="mt-4 font-display text-2xl text-crust">{money(burger.price)}</p>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">{burger.description}</p>

        <div role="group" aria-label="Version" className="mt-7 inline-flex rounded-full border-2 border-crust p-1">
          {[["Our way", ours, () => show(OURS), false], ["My version", !ours, () => show(theirs), ours && !theirs]].map(([label, on, act, off]) => (
            <button key={label} type="button" aria-pressed={on} disabled={off} onClick={on ? undefined : act} className={`min-h-11 rounded-full px-5 font-semibold transition-colors disabled:opacity-50 ${on ? "bg-crust text-cream" : "text-crust enabled:hover:bg-crust/10"}`}>
              {label}
            </button>
          ))}
        </div>

        {removableIn(burger).length > 0 && <fieldset className="mt-10">
          <legend className="font-display text-xl text-crust">What&apos;s on it</legend>
          <p className="mt-1">Untick anything you don&apos;t want.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {removableIn(burger).map((id) => (
              <label key={id} className="group flex min-h-14 cursor-pointer items-center gap-2 rounded-xl border-2 border-crust/25 bg-paper py-1 pl-2 pr-4 font-semibold transition-colors has-checked:border-crust has-focus-visible:outline-3 has-focus-visible:outline-offset-2 not-has-checked:bg-transparent">
                <input type="checkbox" checked={!removed.includes(id)} onChange={() => toggle(id)} className="size-5 accent-crust" />
                <span className="transition-opacity group-not-has-checked:opacity-40"><Thumb id={id} /></span>
                <span className="group-not-has-checked:line-through">{INGREDIENTS[id].name}</span>
              </label>
            ))}
          </div>
        </fieldset>}

        {available.length > 0 && <div className="mt-10">
          <h2 className="font-display text-xl text-crust">Pile more on</h2>
          <ul className="mt-3 divide-y-2 divide-crust/15">
            {available.map(({ id, price: cost }) => (
              <li key={id} className="flex items-center gap-3 py-2.5">
                <span className="max-[374px]:hidden"><Thumb id={id} /></span>
                <span className="min-w-0 flex-1 font-semibold">{INGREDIENTS[id].name}</span>
                <span className="tabular-nums">+{money(cost)}</span>
                <Stepper value={extras[id] ?? 0} max={MAX_EXTRA} onChange={(n) => change({ extras: { ...extras, [id]: n } })} label={`Extra ${INGREDIENTS[id].name.toLowerCase()}`} />
              </li>
            ))}
          </ul>
        </div>}

        {ids.length > 3 && <StackEditor ids={ids} custom={!!stack} onChange={(next) => change({ stack: next })} />}

        <div className="mt-6 flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2">
          <Button variant="outline" disabled={ours} onClick={() => { saveBuild(burger.slug, build); setJustSaved(true); }}>Save my version</Button>
          <p role="status" className="font-semibold">{justSaved ? "Saved on this device for next time." : ""}</p>
        </div>

        <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex items-center gap-3 bg-cream px-5 py-4 md:-mx-10 md:px-10 lg:-mx-14 lg:px-14">
          <Stepper value={qty} min={1} onChange={setQty} label={burger.name} />
          <Button onClick={add} disabled={!burger.available} className="min-w-0 flex-1 max-[374px]:px-3">
            {burger.available ? `Add to bag, ${money(price)}` : "Sold out today"}
          </Button>
        </div>
      </div>
    </div>
  );
}
