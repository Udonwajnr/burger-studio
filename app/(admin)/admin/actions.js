"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { BOTTOM_BUNS, INGREDIENTS, TOP_BUNS } from "@/lib/ingredients";
import { BUILD_SLUG, EXTRA_IDS } from "@/lib/menu";
import { PROMO_KINDS, STATUSES } from "@/lib/order";
import { DEFAULT_SETTINGS } from "@/lib/site";
import { endSession, hasAdmins, requireAdmin, startSession } from "@/lib/server/auth";
import { all, get, getDb, run, transaction } from "@/lib/server/db";
import { addSamples, countSamples, deleteSamples, setStatus } from "@/lib/server/orders";
import { MIN_PASSWORD, checkPassword, hashPassword } from "@/lib/server/password";
import { SHOP_TAG, readBurger, readSide } from "@/lib/server/shop";
import { MAX_UPLOAD, deletePhoto, savePhoto } from "@/lib/server/uploads";

const LOCK_AFTER = 5;
const LOCK_FOR = 15 * 60 * 1000;
const MAX_PRICE = 100000;

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const isPrice = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_PRICE;
const isEmail = (s) => /^\S+@\S+\.\S+$/.test(s);

/* Accounts */

// Compared against when the email is unknown, so both cases take the same time.
let decoy;

export async function login(_, form) {
  const email = text(form.get("email"), 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 500);
  const now = Date.now();
  run("DELETE FROM login_failures WHERE at < ?", now - LOCK_FOR);
  if (get("SELECT COUNT(*) AS n FROM login_failures WHERE email = ?", email).n >= LOCK_AFTER) {
    return { email, error: "Too many attempts. Wait 15 minutes, then try again." };
  }
  // Counted before the slow check, so parallel guesses can't slip past the limit.
  run("INSERT INTO login_failures (email, at) VALUES (?, ?)", email, now);
  const admin = get("SELECT id, password FROM admins WHERE email = ?", email);
  decoy ??= hashPassword("not a real password");
  const correct = await checkPassword(password, admin?.password ?? (await decoy));
  if (!admin || !correct) return { email, error: "That email and password don't match." };
  run("DELETE FROM login_failures WHERE email = ?", email);
  await startSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Creates the first account. Development only: on a live server use `npm run admin:create`. */
export async function setup(_, form) {
  if (process.env.NODE_ENV !== "development" || hasAdmins()) redirect("/admin/login");
  const name = text(form.get("name"), 80);
  const email = text(form.get("email"), 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { name, email };
  if (!name) return { ...values, error: "Enter your name." };
  if (!isEmail(email)) return { ...values, error: "Enter a valid email address." };
  if (password.length < MIN_PASSWORD) return { ...values, error: `Use at least ${MIN_PASSWORD} characters for the password.` };
  const { lastInsertRowid } = run(
    "INSERT INTO admins (email, name, password, created_at) VALUES (?, ?, ?, ?)", email, name, await hashPassword(password), Date.now(),
  );
  await startSession(Number(lastInsertRowid));
  redirect("/admin");
}

export async function changePassword(_, form) {
  const admin = await requireAdmin();
  const next = String(form.get("next") ?? "");
  const { password } = get("SELECT password FROM admins WHERE id = ?", admin.id);
  if (!(await checkPassword(String(form.get("current") ?? ""), password))) return { error: "Your current password isn't right." };
  if (next.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters.` };
  run("UPDATE admins SET password = ? WHERE id = ?", await hashPassword(next), admin.id);
  // Signs out every other device.
  run("DELETE FROM sessions WHERE admin_id = ?", admin.id);
  await startSession(admin.id);
  return { saved: true };
}

/* Orders */

export async function updateOrder(number, status) {
  const admin = await requireAdmin();
  if (!STATUSES.includes(status)) return { error: "Unknown status." };
  setStatus(number, status, admin.name);
  refresh();
  return {};
}

export async function loadSamples() {
  await requireAdmin();
  if (!countSamples()) addSamples();
  refresh();
}

export async function clearSamples() {
  await requireAdmin();
  deleteSamples();
  refresh();
}

/* Menu */

function validLayers(layers) {
  return (
    Array.isArray(layers) && layers.length >= 3 && layers.length <= 16 &&
    layers.every((id) => typeof id === "string" && Object.hasOwn(INGREDIENTS, id)) &&
    BOTTOM_BUNS.includes(layers[0]) && TOP_BUNS.includes(layers.at(-1)) &&
    layers.slice(1, -1).every((id) => !BOTTOM_BUNS.includes(id) && !TOP_BUNS.includes(id))
  );
}

function freeSlug(name) {
  const base = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "burger";
  let slug = base;
  for (let n = 2; ["new", BUILD_SLUG].includes(slug) || readBurger(slug) || readSide(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Works out the photo to keep: the uploaded one, the current one, or none. */
async function choosePhoto(form, current) {
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) return { photo: current };
  if (file.size > MAX_UPLOAD) return { error: "That photo is over 8 MB. Use a smaller one." };
  try {
    return { photo: await savePhoto(file) };
  } catch {
    return { error: "We couldn't read that photo. Use a PNG, JPEG or WebP." };
  }
}

/** `slug` is null for a new burger. The form carries JSON in "burger" and an optional "photo". */
export async function saveBurger(slug, form) {
  await requireAdmin();
  const existing = slug ? readBurger(slug) : null;
  if (slug && !existing) return { error: "This burger has been deleted." };
  let input;
  try {
    input = JSON.parse(String(form.get("burger")));
  } catch {
    return { error: "Something went wrong with the form. Reload the page and try again." };
  }
  const burger = {
    name: text(input.name, 60),
    label: text(input.label, 24),
    summary: text(input.summary, 160),
    description: text(input.description, 600),
  };
  if (!burger.name) return { error: "Give the burger a name." };
  if (!isPrice(input.price) || !input.price) return { error: "Enter a price between $0.01 and $1,000." };
  if (!burger.summary) return { error: "Add a short summary. It's shown on the home page." };
  if (!validLayers(input.layers)) return { error: "A burger needs a bun and at least one layer between." };

  const { photo, error } = await choosePhoto(form, (input.keepPhoto && existing?.photo) || null);
  if (error) return { error };

  const values = [burger.name, input.price, burger.summary, burger.description || burger.summary, burger.label, JSON.stringify(input.layers), photo, input.available ? 1 : 0];
  let saved = slug;
  if (existing) {
    run("UPDATE burgers SET name = ?, price = ?, summary = ?, description = ?, label = ?, layers = ?, photo = ?, available = ? WHERE slug = ?", ...values, slug);
    if (existing.photo !== photo) await deletePhoto(existing.photo);
  } else {
    saved = freeSlug(burger.name);
    const { next } = get("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM burgers");
    run("INSERT INTO burgers (name, price, summary, description, label, layers, photo, available, slug, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", ...values, saved, next);
  }
  updateTag(SHOP_TAG);
  return { saved: true, slug: saved };
}

export async function setAvailable(slug, available) {
  await requireAdmin();
  // A slug is only ever in one of these.
  for (const table of ["burgers", "sides"]) run(`UPDATE ${table} SET available = ? WHERE slug = ?`, available ? 1 : 0, String(slug));
  updateTag(SHOP_TAG);
}

export async function moveBurger(slug, by) {
  await requireAdmin();
  transaction(getDb(), () => {
    const order = all("SELECT slug FROM burgers ORDER BY position, name").map((b) => b.slug);
    const from = order.indexOf(slug);
    const to = from + (by < 0 ? -1 : 1);
    if (from < 0 || to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to], order[from]];
    order.forEach((s, i) => run("UPDATE burgers SET position = ? WHERE slug = ?", i, s));
  });
  updateTag(SHOP_TAG);
}

export async function deleteBurger(slug) {
  await requireAdmin();
  const burger = readBurger(String(slug));
  if (burger) {
    run("DELETE FROM burgers WHERE slug = ?", burger.slug);
    await deletePhoto(burger.photo);
    updateTag(SHOP_TAG);
  }
  redirect("/admin/menu");
}

/** Drinks and sides. `slug` is null for a new one. */
export async function saveSide(slug, form) {
  await requireAdmin();
  const existing = slug ? readSide(String(slug)) : null;
  if (slug && !existing) return { error: "This item has been deleted." };
  let input;
  try {
    input = JSON.parse(String(form.get("side")));
  } catch {
    return { error: "Something went wrong with the form. Reload the page and try again." };
  }
  const name = text(input.name, 60);
  const summary = text(input.summary, 120);
  const description = text(input.description, 600);
  const kind = input.kind === "drink" ? "drink" : "side";
  if (!name) return { error: "Give it a name." };
  if (!isPrice(input.price) || !input.price) return { error: "Enter a price between $0.01 and $1,000." };
  const { photo, error } = await choosePhoto(form, (input.keepPhoto && existing?.photo) || null);
  if (error) return { error };

  const values = [name, kind, input.price, summary, description, photo, input.available ? 1 : 0];
  if (existing) {
    run("UPDATE sides SET name = ?, kind = ?, price = ?, summary = ?, description = ?, photo = ?, available = ? WHERE slug = ?", ...values, existing.slug);
    if (existing.photo !== photo) await deletePhoto(existing.photo);
  } else {
    const { next } = get("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM sides");
    run("INSERT INTO sides (name, kind, price, summary, description, photo, available, slug, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", ...values, freeSlug(name), next);
  }
  updateTag(SHOP_TAG);
  return { saved: true };
}

export async function deleteSide(slug) {
  await requireAdmin();
  const side = readSide(String(slug));
  if (side) {
    run("DELETE FROM sides WHERE slug = ?", side.slug);
    await deletePhoto(side.photo);
    updateTag(SHOP_TAG);
  }
  redirect("/admin/menu");
}

/* Offers */

const saveSetting = (key, value) =>
  run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", key, JSON.stringify(value));

export async function saveDeals(input) {
  await requireAdmin();
  if (!isPrice(input?.mealOff) || !isPrice(input.buildBase)) return { error: "Check the amounts." };
  transaction(getDb(), () => {
    saveSetting("mealEnabled", !!input.mealEnabled);
    saveSetting("mealOff", input.mealOff);
    saveSetting("buildEnabled", !!input.buildEnabled);
    saveSetting("buildBase", input.buildBase);
  });
  updateTag(SHOP_TAG);
  return { saved: true };
}

/** `original` is the code being edited, or null for a new one. */
export async function savePromo(original, input) {
  await requireAdmin();
  const code = text(input?.code, 20).toUpperCase();
  const { kind, min } = input ?? {};
  const value = kind === "percent" || kind === "amount" ? input.value : 0;
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return { error: "The code needs 3 to 20 letters or numbers." };
  if (!PROMO_KINDS.includes(kind)) return { error: "Pick what the code gives." };
  if (kind === "percent" && !(Number.isInteger(value) && value >= 1 && value <= 100)) return { error: "Enter a whole number from 1 to 100 for the percentage." };
  if (kind === "amount" && (!isPrice(value) || !value)) return { error: "Enter how much to take off." };
  if (!isPrice(min)) return { error: "Check the minimum spend. Use 0 for none." };
  if (code !== original && get("SELECT 1 FROM promos WHERE code = ?", code)) return { error: `${code} already exists. Edit that one, or pick another code.` };
  const values = [code, kind, value, min, input.shown ? 1 : 0];
  if (original) {
    const { changes } = run("UPDATE promos SET code = ?, kind = ?, value = ?, min = ?, shown = ? WHERE code = ?", ...values, String(original));
    if (!changes) return { error: "This code has been deleted." };
  } else {
    run("INSERT INTO promos (code, kind, value, min, shown, created_at) VALUES (?, ?, ?, ?, ?, ?)", ...values, Date.now());
  }
  updateTag(SHOP_TAG);
  refresh();
  return { saved: true };
}

export async function setPromoActive(code, active) {
  await requireAdmin();
  run("UPDATE promos SET active = ? WHERE code = ?", active ? 1 : 0, String(code));
  updateTag(SHOP_TAG);
  refresh();
}

export async function deletePromo(code) {
  await requireAdmin();
  run("DELETE FROM promos WHERE code = ?", String(code));
  updateTag(SHOP_TAG);
  refresh();
}

export async function saveExtras(extras) {
  await requireAdmin();
  if (!Array.isArray(extras) || !extras.every((e) => EXTRA_IDS.includes(e?.id) && isPrice(e.price))) {
    return { error: "Enter a price for every extra. Use 0 to make one free." };
  }
  for (const e of extras) run("UPDATE extras SET price = ?, available = ? WHERE id = ?", e.price, e.available ? 1 : 0, e.id);
  updateTag(SHOP_TAG);
  return { saved: true };
}

/* Settings */

const isLink = (s) => !s || /^https?:\/\/\S+$/.test(s);

function isTimeZone(timeZone) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return !!timeZone;
  } catch {
    return false;
  }
}

export async function saveSettings(input) {
  await requireAdmin();
  const s = {};
  for (const key of ["phone", "email", "street", "city", "instagram", "tiktok", "facebook", "timeZone"]) s[key] = text(input?.[key], 200);
  for (const key of ["accepting", "onlyWhenOpen"]) s[key] = !!input[key];
  s.deliveryFee = input.deliveryFee;
  s.freeDeliveryFrom = input.freeDeliveryFrom;
  s.hours = DEFAULT_SETTINGS.hours.map((_, i) => {
    const h = input.hours?.[i] ?? {};
    return { open: Number(h.open), close: Number(h.close), closed: !!h.closed };
  });

  if (s.phone.replace(/\D/g, "").length < 7) return { error: "Enter the shop's phone number." };
  if (!isEmail(s.email)) return { error: "Enter a valid email address for the shop." };
  if (!s.street || !s.city) return { error: "Enter the shop's address." };
  if (![s.instagram, s.tiktok, s.facebook].every(isLink)) return { error: "Social links need to start with https://. Leave one empty to hide it." };
  if (!isTimeZone(s.timeZone)) return { error: "Pick a time zone." };
  if (!isPrice(s.deliveryFee) || !isPrice(s.freeDeliveryFrom)) return { error: "Check the delivery prices." };
  if (!s.hours.every((h) => h.closed || (h.open >= 0 && h.open < h.close && h.close <= 1440))) {
    return { error: "Each day has to open before it closes. For past midnight, use 11:59 PM." };
  }
  // Closed days keep valid times, ready for when they're switched back on.
  s.hours = s.hours.map((h, i) => (Number.isInteger(h.open) && Number.isInteger(h.close) ? h : { ...DEFAULT_SETTINGS.hours[i], closed: h.closed }));

  transaction(getDb(), () => Object.entries(s).forEach(([key, value]) => saveSetting(key, value)));
  updateTag(SHOP_TAG);
  return { saved: true };
}
