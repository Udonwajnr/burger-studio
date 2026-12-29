import { BOTTOM_BUNS, INGREDIENTS, TOP_BUNS, isRemovable } from "./ingredients.js";

/** Extras in the order they're stacked. Prices live in the database. */
export const EXTRA_IDS = [
  "patty", "chicken", "garden-patty", "cheese", "swiss", "bacon", "mushrooms", "onion-rings", "pickles", "red-onion", "tomato",
  "lettuce", "cucumber-dill", "house-sauce",
];
export const PATTIES = ["patty", "chicken", "garden-patty"];
const HOT = [...PATTIES, "cheese", "swiss"];
export const MAX_EXTRA = 2;
export const MAX_QTY = 20;

/** Ingredients a customer can leave off, without duplicates. */
export const removableIn = (burger) => [...new Set(burger.layers)].filter(isRemovable);

/** Tells repeated layers apart: ["cheese", "patty", "cheese"] becomes ["cheese:1", "patty:1", "cheese:2"]. */
export function layerKeys(ids) {
  const seen = new Map();
  return ids.map((id) => {
    seen.set(id, (seen.get(id) ?? 0) + 1);
    return `${id}:${seen.get(id)}`;
  });
}
export const layerId = (key) => key.split(":")[0];

/**
 * Puts the fillings between the buns in the customer's order. Works on layer keys, bottom to top.
 * Anything in `wanted` that isn't on the burger is ignored, and anything missing goes in at its usual place,
 * so an old or hand-edited order can never add, drop or duplicate a layer.
 */
export function arrange(keys, wanted) {
  const fillings = keys.slice(1, -1);
  const next = [...new Set(wanted)].filter((key) => fillings.includes(key));
  fillings.forEach((key, i) => {
    if (!next.includes(key)) next.splice(i ? next.indexOf(fillings[i - 1]) + 1 : 0, 0, key);
  });
  return [keys[0], ...next, keys.at(-1)];
}

/** The burger's layers after the customer's changes, bottom to top. `stack` is their own order, if they chose one. */
export function customLayers(burger, removed = [], extras = {}, stack = null) {
  const usual = usualLayers(burger, removed, extras);
  return stack ? arrange(layerKeys(usual), layerKeys(stack)).map(layerId) : usual;
}

/** The customer's order made to fit the burger, or null when it comes to the same thing as ours. */
export function fitStack(burger, removed, extras, stack) {
  if (!stack) return null;
  const layers = customLayers(burger, removed, extras, stack);
  return layers.join() === usualLayers(burger, removed, extras).join() ? null : layers;
}

/** Drops choices the shop no longer offers. `extraList` is the shop's list of extras. */
export function fitBuild(burger, extraList, build) {
  const removed = removableIn(burger).filter((id) => build.removed.includes(id));
  const extras = Object.fromEntries(
    Object.entries(build.extras).filter(([id, n]) => n > 0 && extraList.some((e) => e.id === id && e.available)),
  );
  return { removed, extras, stack: fitStack(burger, removed, extras, build.stack) };
}

function usualLayers(burger, removed, extras) {
  const layers = burger.layers.filter((id) => !removed.includes(id));
  const top = layers.pop();
  for (const id of EXTRA_IDS) {
    const added = Array(extras[id] ?? 0).fill(id);
    // Extra patties and cheese go beside the patty; everything else goes under the lid.
    const anchor = Math.max(...HOT.map((x) => layers.lastIndexOf(x)));
    if (HOT.includes(id)) layers.splice(anchor < 0 ? layers.length : anchor + 1, 0, ...added);
    else layers.push(...added);
  }
  return [...layers, top];
}

/* Build your own. In the bag it's a line with this slug whose `stack` is the whole burger. */

export const BUILD_SLUG = "build";
export const MAX_FILLINGS = 12;

/** What's stopping this from being a burger, in words for the customer, or "". */
export function buildProblem(layers) {
  if (!layers.some((id) => PATTIES.includes(id))) return "Please add a patty. It's not a burger without one.";
  if (layers.length - 2 > MAX_FILLINGS) return `That's as high as we can stack it. Keep it to ${MAX_FILLINGS} layers.`;
  return "";
}

export const buildPrice = (layers, { extras, settings }) =>
  settings.buildBase + layers.slice(1, -1).reduce((sum, id) => sum + (extras.find((e) => e.id === id)?.price ?? 0), 0);

/** Turns a customer's layers into a burger we can price and sell, or null if we can't make it. */
export function customBurger(layers, shop) {
  const possible =
    shop.settings.buildEnabled && Array.isArray(layers) && !buildProblem(layers) &&
    BOTTOM_BUNS.includes(layers[0]) && TOP_BUNS.includes(layers.at(-1)) &&
    layers.slice(1, -1).every((id) => shop.extras.some((e) => e.id === id && e.available));
  return possible ? { slug: BUILD_SLUG, name: "Your own burger", price: buildPrice(layers, shop), layers, available: true } : null;
}

/** `extraPrices` is the shop's list of { id, price }. */
export const unitPrice = (burger, extras, extraPrices) =>
  burger.price + extraPrices.reduce((sum, e) => sum + e.price * (extras[e.id] ?? 0), 0);

/** One of a bag line: a burger with its extras, or a drink or side. */
export const linePrice = (line, extraPrices) => (line.burger ? unitPrice(line.burger, line.extras, extraPrices) : line.item.price);

export function lineKey(slug, removed, extras, stack) {
  const add = Object.keys(extras).sort().map((id) => `${id}x${extras[id]}`);
  return [slug, [...removed].sort().join(","), add.join(","), stack?.join(",") ?? ""].join("|");
}

/** "no lettuce, 1 extra cheddar" */
export function changesText({ removed, extras }) {
  const name = (id) => INGREDIENTS[id]?.name.toLowerCase() ?? id;
  return [
    ...removed.map((id) => `no ${name(id)}`),
    ...Object.entries(extras).map(([id, n]) => `${n} extra ${name(id)}`),
  ].join(", ");
}

/** "Stacked top to bottom: sesame bun, lettuce, beef patty, bottom bun", or "" for our usual order. */
export const stackText = ({ stack }) =>
  stack ? `Stacked top to bottom: ${stack.map((id) => INGREDIENTS[id]?.name.toLowerCase() ?? id).reverse().join(", ")}` : "";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (cents) => usd.format(cents / 100);
