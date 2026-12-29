"use server";

import { createOrder } from "@/lib/server/orders";
import { findPromo } from "@/lib/server/shop";

/** The offer behind a code, or null. */
export async function checkCode(code) {
  return typeof code === "string" ? findPromo(code.slice(0, 40)) : null;
}

/** Public: anyone can order. createOrder checks every field and recalculates every price. */
export async function submitOrder(input) {
  try {
    return createOrder(input);
  } catch (error) {
    console.error("Order failed", error);
    return { error: "We couldn't place your order. Your bag is safe, so please try again." };
  }
}
