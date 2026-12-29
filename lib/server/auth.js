import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { get, run } from "./db";

const COOKIE = "burger_admin";
const WEEK = 7 * 24 * 60 * 60;

// Only a hash is stored, so a leaked database can't be used to sign in.
const hash = (token) => createHash("sha256").update(token).digest("hex");

export async function startSession(adminId) {
  const token = randomBytes(32).toString("base64url");
  run("DELETE FROM sessions WHERE expires_at < ?", Date.now());
  run("INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)", hash(token), adminId, Date.now() + WEEK * 1000);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: WEEK,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE token_hash = ?", hash(token));
  jar.delete(COOKIE);
}

/** The signed-in admin, or null. */
export const getAdmin = cache(async () => {
  // Accounts and expiry times must be read per visit, never while preloading a page.
  await connection();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return get(
    "SELECT a.id, a.email, a.name FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token_hash = ? AND s.expires_at > ?",
    hash(token), Date.now(),
  );
});

/** Every admin page and action must call this first. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export const hasAdmins = () => !!get("SELECT 1 FROM admins LIMIT 1");
