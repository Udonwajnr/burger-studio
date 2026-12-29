/*
 * SQLite, using the driver built into Node. No database server to run.
 * This file avoids aliases and Next imports so the scripts in /scripts can use it too.
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_BURGERS, DEFAULT_EXTRAS, DEFAULT_PROMOS, DEFAULT_SIDES } from "../menu-defaults.js";
import { DEFAULT_SETTINGS } from "../site.js";

export const DATA_DIR = process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data");

const VERSION = 9;

const SCHEMA = `
  CREATE TABLE burgers (
    slug TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    label TEXT NOT NULL DEFAULT '',
    layers TEXT NOT NULL,
    photo TEXT,
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL
  );
  CREATE TABLE extras (
    id TEXT PRIMARY KEY,
    price INTEGER NOT NULL CHECK (price >= 0),
    available INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL CHECK (status IN ('new', 'cooking', 'ready', 'done', 'cancelled')),
    method TEXT NOT NULL CHECK (method IN ('delivery', 'pickup')),
    payment TEXT NOT NULL CHECK (payment IN ('card', 'cash')),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    phone_key TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    promo TEXT,
    subtotal INTEGER NOT NULL,
    discount INTEGER NOT NULL,
    delivery INTEGER NOT NULL,
    total INTEGER NOT NULL,
    sample INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX orders_created ON orders (created_at);
  CREATE INDEX orders_status ON orders (status);
  CREATE INDEX orders_phone ON orders (phone_key);
  -- Items keep their own copy of name, price and layers, so old orders survive menu changes.
  CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    removed TEXT NOT NULL,
    extras TEXT NOT NULL,
    layers TEXT NOT NULL
  );
  CREATE INDEX order_items_order ON order_items (order_id);
  CREATE TABLE order_events (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    by_name TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL
  );
  CREATE INDEX order_events_order ON order_events (order_id);
  CREATE TABLE admins (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE login_failures (email TEXT NOT NULL, at INTEGER NOT NULL);
`;

const SIDES_AND_OFFERS = `
  -- Slugs are unique across burgers and sides, so a bag line only needs the slug.
  CREATE TABLE sides (
    slug TEXT PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('side', 'drink')),
    name TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    summary TEXT NOT NULL DEFAULT '',
    photo TEXT,
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL
  );
  CREATE TABLE promos (
    code TEXT PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('percent', 'amount', 'second', 'delivery')),
    value INTEGER NOT NULL DEFAULT 0,
    min INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    shown INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL
  );
  ALTER TABLE orders ADD COLUMN meal_discount INTEGER NOT NULL DEFAULT 0;
`;

function seedSidesAndOffers(db) {
  const side = db.prepare("INSERT OR IGNORE INTO sides (slug, kind, name, price, summary, position) VALUES (?, ?, ?, ?, ?, ?)");
  const taken = db.prepare("SELECT 1 FROM burgers WHERE slug = ?");
  DEFAULT_SIDES.forEach((s, i) => taken.get(s.slug) || side.run(s.slug, s.kind, s.name, s.price, s.summary, i));

  // The one code used to live in settings, so keep it as the owner left it.
  const old = Object.fromEntries(
    db.prepare("SELECT key, value FROM settings WHERE key IN ('promoCode', 'promoEnabled')").all().map((r) => [r.key, JSON.parse(r.value)]),
  );
  const promo = db.prepare("INSERT OR IGNORE INTO promos (code, kind, value, min, active, created_at) VALUES (?, ?, ?, ?, ?, ?)");
  DEFAULT_PROMOS.forEach((p, i) => {
    const kept = p.kind === "second";
    promo.run((kept && old.promoCode) || p.code, p.kind, p.value, p.min, kept && old.promoEnabled === false ? 0 : 1, Date.now() + i);
  });
  db.exec("DELETE FROM settings WHERE key IN ('promoCode', 'promoEnabled')");
}

// Shown in this order on the menu page. The first is the featured burger.
const MENU_ORDER = ["the-tower", "the-original", "double-smash", "garden", "smokehouse", "crispy-chicken", "smoky-onion", "mushroom-swiss"];

function seedExtras(db) {
  const extra = db.prepare("INSERT OR IGNORE INTO extras (id, price) VALUES (?, ?)");
  for (const e of DEFAULT_EXTRAS) extra.run(e.id, e.price);
}

function seedBurgers(db, burgers, firstPosition = 0) {
  const burger = db.prepare(
    "INSERT OR IGNORE INTO burgers (slug, name, price, summary, description, label, layers, photo, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const b of burgers) {
    burger.run(
      b.slug, b.name, b.price, b.summary, b.description, b.label ?? "",
      JSON.stringify(b.layers), b.photo === null ? null : `/images/menu/${b.slug}.webp`, firstPosition + MENU_ORDER.indexOf(b.slug),
    );
  }
}

function seed(db) {
  seedBurgers(db, DEFAULT_BURGERS);
  seedExtras(db);
  const setting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) setting.run(key, JSON.stringify(value));
}

function open() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(/* turbopackIgnore: true */ DATA_DIR, "burger-studio.db"));
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  transaction(db, () => {
    // To change the schema later: add another "if (version < n) { ... }" and raise VERSION.
    const { user_version: version } = db.prepare("PRAGMA user_version").get();
    if (version < 1) {
      db.exec(SCHEMA);
      seed(db);
    }
    // Set when the customer chose their own order for the layers.
    if (version < 2) db.exec("ALTER TABLE order_items ADD COLUMN stacked INTEGER NOT NULL DEFAULT 0");
    if (version < 3) {
      db.exec(SIDES_AND_OFFERS);
      seedSidesAndOffers(db);
    }
    // Build your own needs a price for every ingredient.
    if (version < 4) seedExtras(db);
    // Four more ingredients, and the burgers made with them, at the end of the menu.
    if (version < 5) {
      seedExtras(db);
      const { next } = db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM burgers").get();
      seedBurgers(db, DEFAULT_BURGERS.filter((b) => ["crispy-chicken", "smoky-onion", "mushroom-swiss"].includes(b.slug) && !db.prepare("SELECT 1 FROM sides WHERE slug = ?").get(b.slug)), next);
    }
    // Photos for the drinks, the chips and the Crispy Chicken. Anything the owner changed stays as it is.
    if (version < 6) {
      const side = db.prepare("UPDATE sides SET photo = ? WHERE slug = ? AND photo IS NULL");
      for (const s of DEFAULT_SIDES) if (s.photo) side.run(s.photo, s.slug);
      const chicken = DEFAULT_BURGERS.find((b) => b.slug === "crispy-chicken");
      db.prepare("UPDATE burgers SET photo = ?, layers = ?, description = ? WHERE slug = ? AND photo IS NULL AND layers = ?").run(
        `/images/menu/${chicken.slug}.webp`, JSON.stringify(chicken.layers), chicken.description, chicken.slug,
        JSON.stringify(["bottom-bun", "house-sauce", "pickles", "chicken", "lettuce", "top-bun"]),
      );
    }
    // Drinks and chips have their own pages, so they need something to say there.
    if (version < 7) {
      db.exec("ALTER TABLE sides ADD COLUMN description TEXT NOT NULL DEFAULT ''");
      const side = db.prepare("UPDATE sides SET description = ? WHERE slug = ? AND name = ?");
      for (const s of DEFAULT_SIDES) side.run(s.description, s.slug, s.name);
    }
    // The iced tea's photo came later than the others.
    if (version < 8) db.exec("UPDATE sides SET photo = '/images/sides/iced-tea.webp' WHERE slug = 'iced-tea' AND photo IS NULL");
    // The shop's own pictures became WebP. Photos uploaded in the admin already were.
    if (version < 9) {
      for (const table of ["burgers", "sides"]) {
        db.exec(`UPDATE ${table} SET photo = replace(photo, '.png', '.webp') WHERE photo LIKE '/images/%.png'`);
      }
    }
    if (version < VERSION) db.exec(`PRAGMA user_version = ${VERSION}`);
  });
  return db;
}

export function transaction(db, work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** One connection per process, kept across hot reloads until the schema changes. */
export function getDb() {
  if (globalThis.__burgerDb?.version !== VERSION) globalThis.__burgerDb = { version: VERSION, db: open() };
  return globalThis.__burgerDb.db;
}

// node:sqlite rows have no prototype, which React can't pass to the browser.
export const all = (sql, ...args) => getDb().prepare(sql).all(...args).map((row) => ({ ...row }));
export const get = (sql, ...args) => {
  const row = getDb().prepare(sql).get(...args);
  return row ? { ...row } : null;
};
export const run = (sql, ...args) => getDb().prepare(sql).run(...args);
