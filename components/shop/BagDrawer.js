"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { setBagOpen } from "@/lib/store";
import { BagLine } from "./BagLine";
import { MealNudge } from "./MealNudge";
import { ClosedNotice } from "./ClosedNotice";
import { useBag, useShop } from "./ShopProvider";
import { Totals } from "./Totals";

export function BagDrawer() {
  const { lines, totals, bagOpen } = useBag();
  const { settings } = useShop();
  const close = () => setBagOpen(false);

  return (
    <Sheet open={bagOpen} onClose={close} label="Your bag" className="w-full bg-cream text-char sm:w-[28rem]">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 pb-3 pt-6">
          <h2 className="display text-3xl text-crust">Your bag</h2>
          <button type="button" onClick={close} className="grid size-12 place-items-center rounded-full border-2 border-crust text-crust hover:bg-crust hover:text-cream" aria-label="Close bag">
            <X size={20} strokeWidth={2.5} aria-hidden />
          </button>
        </div>
        {lines.length ? (
          <>
            <ul className="flex-1 divide-y-2 divide-crust/15 overflow-y-auto px-6">
              {lines.map((line) => <BagLine key={line.key} line={line} />)}
              <MealNudge />
            </ul>
            <div className="bg-paper px-6 pb-6 pt-5">
              <ClosedNotice />
              <Totals totals={totals()} freeFrom={settings.freeDeliveryFrom} />
              <Button href="/checkout" onClick={close} className="mt-5 w-full">Go to checkout</Button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col justify-center gap-5 px-6">
            <p className="display text-4xl text-crust">Nothing in here yet.</p>
            <p>Pick a burger and it&apos;ll show up here.</p>
            <Button href="/menu" onClick={close} className="self-start">See the menu</Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
