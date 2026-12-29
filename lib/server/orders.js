import "server-only";
import { randomBytes } from "node:crypto";
import { BUILD_SLUG, MAX_EXTRA, MAX_QTY, customBurger, customLayers, fitStack, linePrice, removableIn } from "../menu";
import { ACTIVE, getTotals } from "../order";
import { openStatus } from "../site";
import { all, get, getDb, run, transaction } from "./db";
import { findPromo, readBurgers, readExtras, readPromos, readSettings, readSides } from "./shop";

/** Customers see 1001, 1002... */
export const orderNumber = (id) => id + 1000;
const orderId = (number) => Number(number) - 1000;

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const digits = (phone) => phone.replace(/\D/g, "");

/** Rebuilds the bag from the database. Nothing about price is taken from the browser. */
function trustedLines(input, { burgers, sides, extras, settings }) {
  if (!Array.isArray(input) || !input.length || input.length > 30) return null;
  const lines = [];
  for (const l of input) {
    const custom = l?.slug === BUILD_SLUG ? customBurger(l.stack, { extras, settings }) : null;
    const burger = custom ?? burgers.find((b) => b.slug === l?.slug && b.available);
    const side = sides.find((s) => s.slug === l?.slug && s.available);
    const qty = Number(l?.qty);
    if ((!burger && !side) || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    if (side) {
      lines.push({ slug: side.slug, item: side, qty, removed: [], extras: {}, stack: null });
      continue;
    }
    if (custom) {
      lines.push({ slug: BUILD_SLUG, item: custom, burger: custom, qty, removed: [], extras: {}, stack: custom.layers });
      continue;
    }
    const removed = removableIn(burger).filter((id) => Array.isArray(l.removed) && l.removed.includes(id));
    const chosen = {};
    for (const [id, count] of Object.entries(l.extras ?? {})) {
      const known = extras.some((e) => e.id === id && e.available);
      if (!known || !Number.isInteger(count) || count < 1 || count > MAX_EXTRA) return null;
      chosen[id] = count;
    }
    const stack = Array.isArray(l.stack) ? l.stack.slice(0, 40).filter((id) => typeof id === "string") : null;
    lines.push({ slug: burger.slug, item: burger, burger, qty, removed, extras: chosen, stack: fitStack(burger, removed, chosen, stack) });
  }
  return lines;
}

function insertOrder(order, lines, extras) {
  const { lastInsertRowid } = run(
    `INSERT INTO orders (token, status, method, payment, name, phone, phone_key, address, city, notes, promo,
       subtotal, meal_discount, discount, delivery, total, sample, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    order.token, order.status, order.method, order.payment, order.name, order.phone, digits(order.phone),
    order.address, order.city, order.notes, order.promo,
    order.subtotal, order.mealDiscount, order.discount, order.delivery, order.total, order.sample ? 1 : 0, order.createdAt,
  );
  const id = Number(lastInsertRowid);
  for (const l of lines) {
    run(
      "INSERT INTO order_items (order_id, slug, name, unit_price, qty, removed, extras, layers, stacked) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      id, l.slug, l.item.name, linePrice(l, extras), l.qty,
      JSON.stringify(l.removed), JSON.stringify(l.extras), JSON.stringify(l.burger ? customLayers(l.burger, l.removed, l.extras, l.stack) : []), l.stack ? 1 : 0,
    );
  }
  return id;
}

const addEvent = (id, status, by, at) =>
  run("INSERT INTO order_events (order_id, status, by_name, at) VALUES (?, ?, ?, ?)", id, status, by, at);

/** Returns { token } or { error, stale? }. `stale` means the shop has changed since the page loaded. */
export function createOrder(input) {
  const burgers = readBurgers();
  const extras = readExtras();
  const settings = readSettings();
  const now = Date.now();

  if (!settings.accepting) return { error: "We've paused online orders for now. Please try again later.", stale: true };
  if (settings.onlyWhenOpen) {
    const status = openStatus(new Date(now), settings);
    if (!status.open) return { error: `We can't take your order yet. ${status.text}.` };
  }

  const lines = trustedLines(input?.lines, { burgers, sides: readSides(), extras, settings });
  if (!lines) return { error: "Something in your bag isn't available any more. Check your bag and try again.", stale: true };

  const method = input.method === "pickup" ? "pickup" : "delivery";
  const order = {
    method,
    payment: input.payment === "cash" ? "cash" : "card",
    name: text(input.name, 80),
    phone: text(input.phone, 30),
    address: method === "delivery" ? text(input.address, 160) : "",
    city: method === "delivery" ? text(input.city, 80) : "",
    notes: text(input.notes, 500),
  };
  if (!order.name || digits(order.phone).length < 7) return { error: "Check your name and phone number." };
  if (method === "delivery" && (!order.address || !order.city)) return { error: "Check your delivery address." };

  const promo = typeof input.promo === "string" ? findPromo(input.promo) : null;
  const totals = getTotals(lines, { extras, settings, promo, method });
  if (totals.total !== input.expectedTotal) {
    return { error: "A price changed while you were ordering. Check the new total and place your order again.", stale: true };
  }

  const recent = get(
    "SELECT COUNT(*) AS n FROM orders WHERE phone_key = ? AND created_at > ? AND sample = 0",
    digits(order.phone), now - 10 * 60 * 1000,
  );
  if (recent.n >= 5) return { error: "That's a lot of orders from one number. Give us a call and we'll help." };

  const token = randomBytes(18).toString("base64url");
  transaction(getDb(), () => {
    const id = insertOrder({ ...order, ...totals, token, status: "new", createdAt: now }, lines, extras);
    addEvent(id, "new", "", now);
  });
  return { token };
}

function withItems(orders) {
  if (!orders.length) return [];
  const marks = orders.map(() => "?").join(",");
  const items = all(`SELECT * FROM order_items WHERE order_id IN (${marks}) ORDER BY id`, ...orders.map((o) => o.id));
  return orders.map(({ token, phone_key, meal_discount: mealDiscount, ...o }) => ({
    ...o,
    mealDiscount,
    number: orderNumber(o.id),
    items: items.filter((i) => i.order_id === o.id).map((i) => {
      const layers = JSON.parse(i.layers);
      return {
        id: i.id, slug: i.slug, name: i.name, unitPrice: i.unit_price, qty: i.qty, layers,
        removed: JSON.parse(i.removed), extras: JSON.parse(i.extras), stack: i.stacked ? layers : null,
      };
    }),
  }));
}

/** What a customer sees on their tracking page. */
export function trackOrder(token) {
  const row = get("SELECT * FROM orders WHERE token = ?", token);
  return row ? withItems([row])[0] : null;
}

export function activeOrders() {
  const marks = ACTIVE.map(() => "?").join(",");
  return withItems(all(`SELECT * FROM orders WHERE status IN (${marks}) ORDER BY created_at`, ...ACTIVE));
}

export function readOrder(number) {
  const row = get("SELECT * FROM orders WHERE id = ?", orderId(number) || 0);
  if (!row) return null;
  return {
    ...withItems([row])[0],
    events: all("SELECT id, status, by_name AS by, at FROM order_events WHERE order_id = ? ORDER BY at, id", row.id),
  };
}

export const PAGE_SIZE = 25;

export function searchOrders({ q = "", status = "", page = 1 }) {
  const where = [];
  const args = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const number = /^#?\d{4,}$/.test(q) ? orderId(q.replace("#", "")) : 0;
    where.push("(name LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR (? <> '' AND phone_key LIKE ?) OR id = ?)");
    args.push(like, like, digits(q), `%${digits(q)}%`, number);
  }
  if (status) {
    where.push("status = ?");
    args.push(status);
  }
  const filter = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const { n } = get(`SELECT COUNT(*) AS n FROM orders ${filter}`, ...args);
  const rows = all(
    `SELECT * FROM orders ${filter} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    ...args, PAGE_SIZE, (page - 1) * PAGE_SIZE,
  );
  return { orders: withItems(rows), count: n };
}

export const ordersSince = (time) => withItems(all("SELECT * FROM orders WHERE created_at >= ? ORDER BY created_at DESC", time));

export const allOrders = () => withItems(all("SELECT * FROM orders ORDER BY created_at DESC"));

export function setStatus(number, status, by) {
  return transaction(getDb(), () => {
    const { changes } = run("UPDATE orders SET status = ? WHERE id = ? AND status <> ?", status, orderId(number) || 0, status);
    if (changes) addEvent(orderId(number), status, by, Date.now());
    return !!changes;
  });
}

export const listCustomers = (q = "") => {
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  // SQLite fills the bare columns from the row holding MAX(created_at): the latest order.
  return all(
    `SELECT * FROM (
       SELECT phone_key, name, phone, address, city, MAX(created_at) AS last_order, COUNT(*) AS orders,
         SUM(CASE WHEN status <> 'cancelled' THEN total ELSE 0 END) AS spent
       FROM orders GROUP BY phone_key
     ) WHERE name LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\'
     ORDER BY last_order DESC LIMIT 200`,
    like, like,
  );
};

/* Sample orders, so the admin can be explored before real ones arrive. */

export const countSamples = () => get("SELECT COUNT(*) AS n FROM orders WHERE sample = 1").n;
export const deleteSamples = () => run("DELETE FROM orders WHERE sample = 1");

export function addSamples() {
  const burgers = readBurgers();
  const extras = readExtras();
  const settings = readSettings();
  if (!burgers.length) return;
  const sides = readSides();
  const promos = readPromos().filter((p) => p.active);
  const now = Date.now();
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  transaction(getDb(), () => {
    for (let i = 0; i < 90; i++) {
      const live = i < 5;
      const age = live ? (i * 4 + 1) * 60000 : 2 * 3600000 + Math.random() ** 1.2 * 13.5 * 86400000;
      const createdAt = Math.round(now - age);
      const customer = 1 + Math.floor(Math.random() * 28);
      const method = Math.random() < 0.65 ? "delivery" : "pickup";
      const slugs = new Set(Array.from({ length: 1 + Math.floor(Math.random() * 2.4) }, () => pick(burgers).slug));
      const lines = [...slugs].map((slug) => {
        const burger = burgers.find((b) => b.slug === slug);
        const options = removableIn(burger);
        const removed = options.length && Math.random() < 0.3 ? [pick(options)] : [];
        const added = extras.length && Math.random() < 0.3 ? { [pick(extras).id]: 1 } : {};
        const upsideDown = Math.random() < 0.15 ? customLayers(burger, removed, added).reverse() : null;
        return {
          slug, item: burger, burger, removed, extras: added,
          qty: Math.random() < 0.25 ? 2 : 1,
          stack: fitStack(burger, removed, added, upsideDown),
        };
      });
      for (const kind of ["side", "drink"]) {
        const options = sides.filter((s) => s.kind === kind);
        if (!options.length || Math.random() < 0.45) continue;
        const item = pick(options);
        lines.push({ slug: item.slug, item, qty: 1, removed: [], extras: {}, stack: null });
      }
      const promo = promos.length && Math.random() < 0.25 ? pick(promos) : null;
      const status = live ? ["new", "new", "cooking", "cooking", "ready"][i] : Math.random() < 0.05 ? "cancelled" : "done";
      const id = insertOrder({
        ...getTotals(lines, { extras, settings, promo, method }),
        token: randomBytes(18).toString("base64url"),
        status, method, createdAt, sample: true,
        payment: Math.random() < 0.7 ? "card" : "cash",
        name: `Sample customer ${customer}`,
        phone: `(555) 010-${String(customer).padStart(4, "0")}`,
        address: method === "delivery" ? `${customer} Sample Street` : "",
        city: method === "delivery" ? "Sampleville" : "",
        notes: Math.random() < 0.15 ? "Extra napkins, please." : "",
      }, lines, extras);
      const steps = { new: ["new"], cooking: ["new", "cooking"], ready: ["new", "cooking", "ready"], done: ["new", "cooking", "ready", "done"], cancelled: ["new", "cancelled"] };
      steps[status].forEach((s, n) => addEvent(id, s, n ? "Sample" : "", Math.min(now, createdAt + n * (live ? 60000 : 8 * 60000))));
    }
  });
}
