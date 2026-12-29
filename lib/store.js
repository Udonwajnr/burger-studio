"use client";

import { useSyncExternalStore } from "react";
import { INGREDIENTS } from "./ingredients";
import { EXTRA_IDS, MAX_EXTRA, MAX_QTY, lineKey } from "./menu";
import { PROMO_KINDS } from "./order";

const KEY = "burger-studio";
const INITIAL = { ready: false, lines: [], builds: {}, promo: null, orderToken: null, bagOpen: false };

let state = INITIAL;
const listeners = new Set();

/** Saved data can be hand-edited or out of date, so keep only the right shapes. */
function cleanBuild(saved) {
  const known = (ids) => ids.filter((id) => typeof id === "string" && Object.hasOwn(INGREDIENTS, id));
  const extras = {};
  for (const id of EXTRA_IDS) {
    const n = Math.min(MAX_EXTRA, Math.floor(Number(saved?.extras?.[id]) || 0));
    if (n > 0) extras[id] = n;
  }
  return {
    removed: Array.isArray(saved?.removed) ? known(saved.removed) : [],
    extras,
    stack: Array.isArray(saved?.stack) ? known(saved.stack) : null,
  };
}

const cleanBuilds = (builds) =>
  Object.fromEntries(Object.entries(builds && typeof builds === "object" ? builds : {}).map(([slug, b]) => [slug, cleanBuild(b)]));

function cleanLines(lines) {
  if (!Array.isArray(lines)) return [];
  const found = new Map();
  for (const l of lines) {
    if (typeof l?.slug !== "string") continue;
    const build = cleanBuild(l);
    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(l.qty) || 1)));
    const key = lineKey(l.slug, build.removed, build.extras, build.stack);
    found.set(key, { key, slug: l.slug, ...build, qty });
  }
  return [...found.values()];
}

/** { code, kind, value, min }, as the server gave it. The server checks it again when ordering. */
function cleanPromo(p) {
  const amount = (n) => Number.isInteger(n) && n >= 0;
  if (typeof p?.code !== "string" || !PROMO_KINDS.includes(p.kind) || !amount(p.value) || !amount(p.min)) return null;
  return { code: p.code, kind: p.kind, value: p.value, min: p.min };
}

const string = (value) => (typeof value === "string" ? value : null);

function read() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    // Storage blocked or corrupted: start with an empty bag.
  }
  return { ready: true, lines: cleanLines(saved.lines), builds: cleanBuilds(saved.builds), promo: cleanPromo(saved.promo), orderToken: string(saved.orderToken) };
}

function getSnapshot() {
  if (!state.ready) state = { ...state, ...read() };
  return state;
}

function set(patch) {
  state = { ...getSnapshot(), ...patch };
  try {
    const { lines, builds, promo, orderToken } = state;
    localStorage.setItem(KEY, JSON.stringify({ lines, builds, promo, orderToken }));
  } catch {
    // The bag still works for this visit.
  }
  listeners.forEach((l) => l());
}

function onStorage(e) {
  if (e.key !== KEY) return;
  state = { ...state, ...read() };
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

/** Raw saved state. Components usually want useBag(), which checks it against the menu. */
export const useStore = () => useSyncExternalStore(subscribe, getSnapshot, () => INITIAL);

/** Adds lines of { slug, removed, extras, stack, qty } and opens the bag. */
export function addLines(added) {
  const merged = new Map(getSnapshot().lines.map((l) => [l.key, l]));
  for (const { slug, removed = [], extras = {}, stack = null, qty = 1 } of added) {
    const chosen = Object.fromEntries(Object.entries(extras).filter(([, n]) => n > 0));
    const key = lineKey(slug, removed, chosen, stack);
    const total = (merged.get(key)?.qty ?? 0) + qty;
    merged.set(key, { key, slug, removed, extras: chosen, stack, qty: Math.min(MAX_QTY, total) });
  }
  set({ lines: [...merged.values()], bagOpen: true });
}

export const addToBag = (slug, options) => addLines([{ slug, ...options }]);

export function setQty(key, qty) {
  const { lines } = getSnapshot();
  set({
    lines:
      qty < 1
        ? lines.filter((l) => l.key !== key)
        : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
  });
}

/** Remembers how this customer likes a burger, on this device. */
export const saveBuild = (slug, build) => set({ builds: { ...getSnapshot().builds, [slug]: build } });

export const setBagOpen = (bagOpen) => set({ bagOpen });
export const setPromo = (promo) => set({ promo });

/** The order itself lives in the database. The browser only keeps the key to look it up. */
export const orderPlaced = (orderToken) => set({ lines: [], promo: null, bagOpen: false, orderToken });
