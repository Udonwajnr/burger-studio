import "server-only";
import { cacheTag } from "next/cache";
import { EXTRA_IDS } from "../menu";
import { DEFAULT_SETTINGS } from "../site";
import { all, get } from "./db";

/** Admin changes call updateTag(SHOP_TAG) so the shop picks them up at once. */
export const SHOP_TAG = "shop";

const toBurger = (row) => ({ ...row, layers: JSON.parse(row.layers), available: !!row.available });

export const readBurgers = () => all("SELECT * FROM burgers ORDER BY position, name").map(toBurger);

export function readBurger(slug) {
  const row = get("SELECT * FROM burgers WHERE slug = ?", slug);
  return row && toBurger(row);
}

export const readExtras = () =>
  all("SELECT * FROM extras")
    .map((e) => ({ ...e, available: !!e.available }))
    .sort((a, b) => EXTRA_IDS.indexOf(a.id) - EXTRA_IDS.indexOf(b.id));

const toSide = (row) => ({ ...row, available: !!row.available });

export const readSides = () => all("SELECT * FROM sides ORDER BY kind DESC, position, name").map(toSide);

export function readSide(slug) {
  const row = get("SELECT * FROM sides WHERE slug = ?", slug);
  return row && toSide(row);
}

const PROMO = "code, kind, value, min";

/** Codes the shop advertises. Others still work, but only for people who were given them. */
const readOffers = () => all(`SELECT ${PROMO} FROM promos WHERE active = 1 AND shown = 1 ORDER BY created_at`);

export const findPromo = (code) => get(`SELECT ${PROMO} FROM promos WHERE active = 1 AND code = ?`, String(code ?? "").trim().toUpperCase());

/** For the admin, with how often each was used. */
export const readPromos = () =>
  all(`SELECT ${PROMO}, active, shown,
         (SELECT COUNT(*) FROM orders o WHERE o.promo = p.code AND o.status <> 'cancelled' AND o.sample = 0) AS uses
       FROM promos p ORDER BY created_at`).map((p) => ({ ...p, active: !!p.active, shown: !!p.shown }));

export const readSettings = () => ({
  ...DEFAULT_SETTINGS,
  ...Object.fromEntries(all("SELECT key, value FROM settings").map((r) => [r.key, JSON.parse(r.value)])),
});

/** Everything the public shop needs, cached until something changes in the admin. */
export async function getShop() {
  "use cache";
  cacheTag(SHOP_TAG);
  return { burgers: readBurgers(), sides: readSides(), extras: readExtras(), offers: readOffers(), settings: readSettings() };
}
