// The menu a new database starts with. After that, edit the menu in /admin.
// All prices are in cents.
export const DEFAULT_BURGERS = [
  {
    slug: "the-original",
    name: "The Original",
    price: 1150,
    summary: "One thick patty, cheddar, tomato and lettuce on a sesame bun.",
    description:
      "The one we'd hand you if you'd never been in. A thick beef patty with a hard sear, cheddar put on while it's still on the grill, then cold tomato and crisp lettuce to cut through it.",
    layers: ["bottom-bun", "patty", "cheese", "tomato", "lettuce", "top-bun"],
  },
  {
    slug: "double-smash",
    name: "Double Smash",
    price: 1350,
    summary: "Two patties, two slices of cheddar, pickles and a lot of house sauce.",
    description:
      "Two patties pressed flat so the edges go crisp, with cheddar melted between them. Pickles and house sauce sit underneath, so every bite gets some. Take napkins.",
    layers: ["bottom-bun-plain", "house-sauce", "pickles", "patty", "cheese", "patty", "cheese", "top-bun"],
  },
  {
    slug: "smokehouse",
    name: "Smokehouse",
    price: 1450,
    summary: "Smoked bacon, cheddar and raw red onion on a soft potato bun.",
    description:
      "Bacon cooked until it holds its shape, laid over melted cheddar. Raw red onion keeps it sharp, and the plain potato bun stays out of the way.",
    layers: ["bottom-bun-plain", "patty", "cheese", "bacon", "red-onion", "top-bun-plain"],
  },
  {
    slug: "garden",
    label: "No meat",
    name: "The Garden",
    price: 1200,
    summary: "Chickpea and carrot patty with cucumber, tomato and dill yogurt.",
    description:
      "A chickpea, carrot and parsley patty, fried until the outside crunches. Cucumber and dill yogurt cool it down. No meat, and it doesn't pretend otherwise.",
    layers: ["bottom-bun", "lettuce", "garden-patty", "tomato", "cucumber-dill", "top-bun"],
  },
  {
    slug: "the-tower",
    name: "The Tower",
    price: 1700,
    summary: "Two patties, bacon, double cheddar, tomato, onion and lettuce.",
    description:
      "Everything on the board, in one bun. Two patties, two slices of cheddar, bacon, tomato, red onion and lettuce top and bottom. Press down before you start.",
    layers: [
      "bottom-bun", "lettuce", "patty", "cheese", "red-onion", "tomato",
      "patty", "cheese", "bacon", "lettuce", "top-bun",
    ],
  },
  {
    slug: "crispy-chicken",
    label: "New",
    name: "Crispy Chicken",
    price: 1350,
    summary: "Crispy fried chicken, pickles, lettuce and house sauce on a sesame bun.",
    description:
      "A chicken fillet fried until the coating shatters. Cold lettuce goes underneath for more crunch, with pickles and house sauce on top to keep it sharp.",
    layers: ["bottom-bun", "lettuce", "chicken", "pickles", "house-sauce", "top-bun"],
  },
  {
    slug: "smoky-onion",
    label: "New",
    name: "Smoky Onion",
    price: 1550,
    photo: null,
    summary: "Beef, cheddar, smoked bacon and a pile of crispy onion rings.",
    description:
      "Melted cheddar and smoked bacon over a seared beef patty, with crispy onion rings stacked on top and house sauce under the lid. It's loud, and it's meant to be.",
    layers: ["bottom-bun", "patty", "cheese", "bacon", "onion-rings", "house-sauce", "top-bun"],
  },
  {
    slug: "mushroom-swiss",
    label: "New",
    name: "Mushroom Swiss",
    price: 1450,
    photo: null,
    summary: "Beef, melted Swiss cheese and fried mushrooms on a soft potato bun.",
    description:
      "Swiss cheese melted right down the sides of a beef patty, then a layer of mushrooms fried until they're golden. Rich, simple and hard to share.",
    layers: ["bottom-bun-plain", "patty", "swiss", "mushrooms", "top-bun-plain"],
  },
];

export const DEFAULT_SIDES = [
  { slug: "chips", photo: "/images/sides/chips.webp", kind: "side", name: "Chips", price: 450, summary: "Thick cut, fried until they crackle, with flaky salt.",
    description: "Whole potatoes, skins off, cut thick and fried twice. The first fry makes the middle fluffy, the second makes the outside crackle. Flaky salt goes on while they're still hot." },
  { slug: "loaded-chips", photo: "/images/sides/loaded-chips.webp", kind: "side", name: "Loaded chips", price: 650, summary: "Our chips under melted cheddar, bacon and chives.",
    description: "A tray of our thick cut chips with melted cheddar poured over, then crisp smoked bacon and chopped chives. Meant for sharing, though nobody will check." },
  { slug: "cola", photo: "/images/sides/cola.webp", kind: "drink", name: "Cola", price: 300, summary: "Ice cold, with plenty of ice.",
    description: "A tall glass of classic cola, poured cold over plenty of ice. The fizz cuts through cheddar and bacon like nothing else." },
  { slug: "lemonade", photo: "/images/sides/lemonade.webp", kind: "drink", name: "Cloudy lemonade", price: 350, summary: "Sharp lemon, a little sugar and mint.",
    description: "Lemon juice, a little sugar and still water, left cloudy and served over ice with fresh mint. Sharp first, sweet after. Very good with anything fried." },
  { slug: "iced-tea", photo: "/images/sides/iced-tea.webp", kind: "drink", name: "Peach iced tea", price: 350, summary: "Black tea and peach over ice.",
    description: "Black tea brewed strong, chilled and sweetened with peach, then poured over ice. Light enough to drink alongside a big burger." },
  { slug: "strawberry-shake", photo: "/images/sides/strawberry-shake.webp", kind: "drink", name: "Strawberry shake", price: 600, summary: "Thick enough to fight the straw.",
    description: "Strawberries and vanilla ice cream blended until it barely moves, with whipped cream on top. Order it as a drink or call it dessert." },
];

export const DEFAULT_PROMOS = [
  { code: "SECONDS", kind: "second", value: 0, min: 0 },
  { code: "HELLO10", kind: "percent", value: 10, min: 2000 },
  { code: "FREERIDE", kind: "delivery", value: 0, min: 2500 },
];

export const DEFAULT_EXTRAS = [
  { id: "patty", price: 350 },
  { id: "chicken", price: 400 },
  { id: "garden-patty", price: 350 },
  { id: "cheese", price: 100 },
  { id: "swiss", price: 100 },
  { id: "bacon", price: 200 },
  { id: "mushrooms", price: 100 },
  { id: "onion-rings", price: 150 },
  { id: "pickles", price: 50 },
  { id: "red-onion", price: 50 },
  { id: "house-sauce", price: 50 },
  { id: "tomato", price: 50 },
  { id: "lettuce", price: 50 },
  { id: "cucumber-dill", price: 100 },
];
