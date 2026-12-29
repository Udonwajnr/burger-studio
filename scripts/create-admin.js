// Adds an admin, or resets the password of an existing one:  npm run admin:create
import readline from "node:readline";
import { get, run } from "../lib/server/db.js";
import { MIN_PASSWORD, hashPassword } from "../lib/server/password.js";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
const write = rl._writeToOutput?.bind(rl);

async function ask(question, secret = false) {
  process.stdout.write(question);
  if (write) rl._writeToOutput = secret ? () => {} : write;
  const { value = "" } = await lines.next();
  if (secret) process.stdout.write("\n");
  return value;
}

const email = (await ask("Email: ")).trim().toLowerCase();
if (!/^\S+@\S+\.\S+$/.test(email)) {
  console.error("That doesn't look like an email address.");
  process.exit(1);
}
const existing = get("SELECT id, name FROM admins WHERE email = ?", email);
const name = existing?.name ?? ((await ask("Name: ")).trim() || email);
const password = await ask(`${existing ? "New password" : "Password"} (at least ${MIN_PASSWORD} characters, hidden as you type): `, true);
rl.close();
if (password.length < MIN_PASSWORD) {
  console.error("That password is too short. Nothing was saved.");
  process.exit(1);
}

const hashed = await hashPassword(password);
if (existing) {
  run("UPDATE admins SET password = ? WHERE id = ?", hashed, existing.id);
  run("DELETE FROM sessions WHERE admin_id = ?", existing.id);
  run("DELETE FROM login_failures WHERE email = ?", email);
} else {
  run("INSERT INTO admins (email, name, password, created_at) VALUES (?, ?, ?, ?)", email, name, hashed, Date.now());
}
console.log(existing ? "Password changed. Sign in again at /admin" : "Admin added. Sign in at /admin");
