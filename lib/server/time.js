import "server-only";
import { readSettings } from "./shop";

/** "Dec 29, 3:47 PM" in the shop's time zone. */
export function timeFormatter() {
  const { timeZone } = readSettings();
  const format = new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return (ms) => format.format(ms);
}
