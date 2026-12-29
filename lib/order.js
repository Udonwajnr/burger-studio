import { linePrice, money } from "./menu.js";

export const countItems = (lines) => lines.reduce((n, l) => n + l.qty, 0);

/* Offers */

export const PROMO_KINDS = ["percent", "amount", "second", "delivery"];

/** What a code gives, in words. */
export function promoText({ kind, value }) {
  return {
    percent: `${value}% off`,
    amount: `${money(value)} off`,
    second: "Second burger half price",
    delivery: "Free delivery",
  }[kind];
}

const kindOf = (line) => (line.burger ? "burger" : line.item.kind);

/** How many of each kind are in the bag: { burger, side, drink }. */
export function countKinds(lines) {
  const count = { burger: 0, side: 0, drink: 0 };
  for (const l of lines) count[kindOf(l)] += l.qty;
  return count;
}

/** A meal is any burger, any chips and any drink. */
const countMeals = (lines) => Math.min(...Object.values(countKinds(lines)));

/** Why a code isn't taking anything off yet, or "" when it is. `spend` is the bag after the meal deal. */
function promoNeeds(promo, lines, spend) {
  if (promo.kind === "second" && countKinds(lines).burger < 2) return "Add a second burger to use it.";
  if (spend < promo.min) return `Spend ${money(promo.min - spend)} more to use it.`;
  return "";
}

function promoDiscount(promo, lines, spend) {
  if (promo.kind === "percent") return Math.round((spend * promo.value) / 100);
  if (promo.kind === "amount") return promo.value;
  // Half off the cheapest burger, before extras.
  if (promo.kind === "second") return Math.round(Math.min(...lines.filter((l) => l.burger).map((l) => l.burger.price)) / 2);
  return 0;
}

/**
 * Used by the shop to show a total and by the server to charge one, so they always agree.
 * `promo` is { code, kind, value, min } or null. Each line has an `item`, plus a `burger` if it is one.
 */
export function getTotals(lines, { extras, settings, promo = null, method = "delivery" }) {
  const subtotal = lines.reduce((sum, l) => sum + linePrice(l, extras) * l.qty, 0);
  const mealDiscount = settings.mealEnabled ? Math.min(subtotal, countMeals(lines) * settings.mealOff) : 0;
  const spend = subtotal - mealDiscount;
  const needs = promo ? promoNeeds(promo, lines, spend) : "";
  const used = promo && !needs ? promo : null;
  const discount = used ? Math.min(spend, promoDiscount(used, lines, spend)) : 0;
  const free = method === "pickup" || !lines.length || used?.kind === "delivery" || spend - discount >= settings.freeDeliveryFrom;
  const delivery = free ? 0 : settings.deliveryFee;
  return { subtotal, mealDiscount, discount, delivery, total: spend - discount + delivery, promo: used?.code ?? null, needs };
}

/* Progress */

export const STATUSES = ["new", "cooking", "ready", "done", "cancelled"];
export const ACTIVE = ["new", "cooking", "ready"];

export function statusLabel(status, method) {
  return {
    new: "New",
    cooking: "On the grill",
    ready: method === "pickup" ? "Ready to collect" : "On its way",
    done: method === "pickup" ? "Collected" : "Delivered",
    cancelled: "Cancelled",
  }[status];
}
