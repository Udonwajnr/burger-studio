/*
 * The hero burger, from the lid down, in the order the scroll introduces it.
 *  dy: how far apart it goes, in --g units (negative is up)
 *  dx: sideways offset, in % of the bun's width
 *  r:  tilt in degrees
 * A layer without a title joins the pile together with the one before it.
 */
export const HERO_SLUG = "smoky-onion";
export const HERO_STEPS = [
  { id: "top-bun", title: "Sesame bun", text: "Brushed with butter and toasted, so it holds together to the last bite.", dy: -2.6, dx: 0, r: -7 },
  { id: "onion-rings", title: "Onion rings", text: "Battered, fried until they crackle, then piled on while they're hot.", dy: -1, dx: 5, r: 5 },
  { id: "house-sauce", dy: -1.75, dx: -3, r: -4 },
  { id: "bacon", title: "Smoked bacon", text: "Cooked slowly until the edges catch. This is where the smoke comes from.", dy: -0.15, dx: -5, r: -5 },
  { id: "cheese", title: "Real cheddar", text: "Laid on while the beef is still on the grill, so it melts into the crust.", dy: 0.65, dx: 5, r: 4 },
  { id: "patty", title: "Seared beef", text: "Shaped by hand and seared hard. Dark outside, juicy in the middle.", dy: 1.55, dx: -4, r: -4 },
  { id: "bottom-bun", title: "Toasted base", text: "The bit that does the heavy lifting. Toasted so the juices don't win.", dy: 2.4, dx: 0, r: 3 },
];
