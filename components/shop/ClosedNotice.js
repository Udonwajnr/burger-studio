"use client";

import { useShop } from "./ShopProvider";

export function ClosedNotice() {
  const { settings } = useShop();
  if (settings.accepting) return null;
  return <p className="rounded-lg bg-char px-4 py-3 font-semibold text-cream">We&apos;ve paused online orders for now. You can still fill your bag.</p>;
}
