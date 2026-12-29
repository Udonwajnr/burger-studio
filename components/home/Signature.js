"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AddButton } from "@/components/shop/AddButton";
import { Button } from "@/components/ui/Button";
import { RiseText } from "@/components/ui/RiseText";
import { BurgerPhoto } from "@/components/shop/BurgerPhoto";
import { useShop } from "@/components/shop/ShopProvider";
import { money } from "@/lib/menu";

export function Signature() {
  const burgers = useShop().burgers.filter((b) => b.available);
  const [slug, setSlug] = useState(null);
  const still = useReducedMotion();
  const burger = burgers.find((b) => b.slug === slug) ?? burgers[0];
  if (!burger) return null;

  return (
    <section aria-label="Signature burgers" className="relative overflow-hidden bg-crust px-5 py-24 text-cream md:px-8 lg:py-20">
      <RiseText lines={["Pick your mess"]} className="text-center text-[clamp(2.75rem,7vw,8rem)] text-cheese" />

      <div className="mx-auto mt-10 lg:mt-4 grid max-w-[100rem] items-center gap-8 lg:grid-cols-[1fr_1.35fr_auto] lg:gap-12">
        <div className="order-2 lg:order-1 lg:min-h-80" aria-live="polite">
          <h3 className="display text-4xl md:text-5xl">{burger.name}</h3>
          <p className="mt-4 max-w-[38ch] text-lg leading-relaxed">{burger.summary}</p>
          <p className="mt-5 font-display text-3xl text-cheese">{money(burger.price)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <AddButton slug={burger.slug} variant="cheese">Add to bag</AddButton>
            <Button href={`/menu/${burger.slug}#split-${burger.slug}`} variant="outlineLight">Take it apart</Button>
          </div>
        </div>

        <div className="relative order-1 aspect-square lg:max-h-[68svh] w-full justify-self-center lg:order-2">
          <div className="absolute inset-[6%] rounded-full bg-cheese" aria-hidden />
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={burger.slug}
              className="absolute inset-0"
              initial={still ? { opacity: 0 } : { x: "70%", rotate: 24, opacity: 0 }}
              animate={{ x: 0, rotate: 0, opacity: 1 }}
              exit={still ? { opacity: 0 } : { x: "-70%", rotate: -24, opacity: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 22 }}
            >
              <BurgerPhoto burger={burger} alt={burger.name} sizes="(min-width: 1024px) 45vw, 90vw" className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div role="group" aria-label="Choose a burger" className={`order-3 -mx-5 flex gap-3 overflow-x-auto px-5 py-1 lg:mx-0 lg:grid lg:overflow-visible lg:px-0 ${burgers.length > 5 ? "lg:grid-cols-2" : ""}`}>
          {burgers.map((b) => (
            <button
              key={b.slug}
              type="button"
              aria-pressed={b.slug === burger.slug}
              aria-label={b.name}
              onClick={() => setSlug(b.slug)}
              className="group shrink-0 rounded-2xl border-[3px] border-transparent bg-char p-2.5 transition-colors hover:border-cream/50 aria-pressed:border-cheese"
            >
              <BurgerPhoto burger={b} sizes="96px" className="h-16 w-20 transition-transform duration-300 group-hover:scale-110 xl:h-20 xl:w-24" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
