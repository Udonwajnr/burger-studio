/**
 * Geometry for stacking the ingredient photos, in % of the bun's width.
 *  width: how wide the ingredient sits
 *  rise:  how much it lifts whatever is placed on top of it
 *  sag:   how far it hangs below its own seat (cheese corners, lettuce frills)
 *  px:    intrinsic pixel size of the cut-out
 *  file:  name of the image, when it isn't the id. Use a new name for a new picture, so browsers don't show the old one
 */
export const INGREDIENTS = {
  "bottom-bun": { name: "Bottom bun", width: 100, rise: 19, sag: 0, px: [920, 425] },
  "bottom-bun-plain": { name: "Bottom bun", width: 100, rise: 19, sag: 0, px: [800, 385] },
  patty: { name: "Beef patty", file: "patty-juicy", width: 105, rise: 17, sag: 1, px: [961, 479] },
  "garden-patty": { name: "Chickpea patty", width: 101, rise: 19, sag: 0, px: [800, 435] },
  chicken: { name: "Crispy chicken", width: 108, rise: 17, sag: 1, px: [969, 450] },
  cheese: { name: "Cheddar", file: "cheese-melted", width: 107, rise: 4, sag: 19, px: [966, 507] },
  swiss: { name: "Swiss cheese", width: 107, rise: 4, sag: 19, px: [965, 506] },
  tomato: { name: "Tomato", file: "tomato-fresh", width: 98, rise: 6, sag: 1, px: [966, 427] },
  lettuce: { name: "Lettuce", file: "lettuce-fresh", width: 111, rise: 6, sag: 11, px: [975, 417] },
  "red-onion": { name: "Red onion", file: "red-onion-fresh", width: 98, rise: 5, sag: 1, px: [968, 409] },
  pickles: { name: "Pickles", file: "pickles-fresh", width: 98, rise: 5, sag: 2, px: [969, 416] },
  bacon: { name: "Smoked bacon", width: 116, rise: 6, sag: 3, px: [1000, 336] },
  mushrooms: { name: "Mushrooms", width: 100, rise: 8, sag: 2, px: [962, 459] },
  "onion-rings": { name: "Onion rings", width: 102, rise: 12, sag: 2, px: [967, 491] },
  "house-sauce": { name: "House sauce", file: "house-sauce-fresh", width: 97, rise: 3, sag: 4, px: [970, 393] },
  "cucumber-dill": { name: "Cucumber and dill", width: 90, rise: 8, sag: 2, px: [802, 402] },
  "top-bun": { name: "Sesame bun", width: 101, rise: 0, sag: 3, px: [793, 345] },
  "top-bun-plain": { name: "Potato bun", width: 101, rise: 0, sag: 3, px: [770, 339] },
};

/** Layers a new burger can be built from, by role. */
export const TOP_BUNS = ["top-bun", "top-bun-plain"];
export const BOTTOM_BUNS = ["bottom-bun", "bottom-bun-plain"];

const FIXED = new Set(["bottom-bun", "bottom-bun-plain", "top-bun", "top-bun-plain", "patty", "chicken", "garden-patty"]);

export const isRemovable = (id) => !FIXED.has(id);

export const ingredientSrc = (id) => `/images/burger/${INGREDIENTS[id].file ?? id}.webp`;

/** Turns a bottom-to-top list of ingredient ids into positioned layers. */
export function stackLayers(ids, gap = 0) {
  const seen = {};
  const layers = [];
  let seat = 0;
  let height = 0;
  for (const id of ids) {
    const item = INGREDIENTS[id];
    seen[id] = (seen[id] ?? 0) + 1;
    const bottom = seat - item.sag;
    layers.push({ ...item, id, key: `${id}-${seen[id]}`, bottom });
    height = Math.max(height, bottom + (item.width * item.px[1]) / item.px[0]);
    seat += item.rise + gap;
  }
  return { layers, height };
}
