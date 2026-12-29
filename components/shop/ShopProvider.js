"use client";

import { createContext, useContext, useMemo } from "react";
import { BUILD_SLUG, customBurger, fitBuild } from "@/lib/menu";
import { getTotals } from "@/lib/order";
import { useStore } from "@/lib/store";

const ShopContext = createContext(null);

export function ShopProvider({ shop, children }) {
  return <ShopContext value={shop}>{children}</ShopContext>;
}

/** { burgers, sides, extras, offers, settings } from the database. */
export const useShop = () => useContext(ShopContext);

/** A saved bag can be older than the menu, so drop whatever is no longer sold. */
function currentLines(lines, shop) {
  const { burgers, sides, extras } = shop;
  return lines.flatMap((l) => {
    if (l.slug === BUILD_SLUG) {
      const custom = customBurger(l.stack, shop);
      return custom ? [{ ...l, item: custom, burger: custom, removed: [], extras: {} }] : [];
    }
    const burger = burgers.find((b) => b.slug === l.slug && b.available);
    if (!burger) {
      const side = sides.find((s) => s.slug === l.slug && s.available);
      return side ? [{ ...l, item: side, removed: [], extras: {}, stack: null }] : [];
    }
    return [{ ...l, item: burger, burger, ...fitBuild(burger, extras, l) }];
  });
}

export function useBag() {
  const shop = useShop();
  const store = useStore();
  const { lines: saved, promo } = store;
  return useMemo(() => {
    const lines = currentLines(saved, shop);
    return { ...store, lines, totals: (method) => getTotals(lines, { ...shop, promo, method }) };
  }, [saved, promo, shop, store]);
}
