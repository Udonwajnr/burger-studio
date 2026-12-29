import "server-only";
import { ordersSince } from "./orders";
import { readSettings } from "./shop";

const DAY = 24 * 60 * 60 * 1000;
const DAYS_SHOWN = 14;

/** Sales figures by calendar day in the shop's time zone. Cancelled orders don't count. */
export function readDashboard() {
  const { timeZone } = readSettings();
  const now = Date.now();
  const key = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const orders = ordersSince(now - (DAYS_SHOWN + 1) * DAY);

  // Step through dates at noon UTC so daylight saving can't skip or repeat one.
  const today = key.format(now);
  const noon = Date.parse(`${today}T12:00:00Z`);
  const days = Array.from({ length: DAYS_SHOWN }, (_, i) => {
    const date = new Date(noon - (DAYS_SHOWN - 1 - i) * DAY);
    const part = (options) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(date);
    return {
      key: date.toISOString().slice(0, 10),
      label: part({ day: "numeric" }),
      full: part({ weekday: "long", month: "long", day: "numeric" }),
      sales: 0,
      orders: 0,
    };
  });
  const byKey = new Map(days.map((d) => [d.key, d]));
  const burgers = new Map();
  for (const o of orders) {
    const day = byKey.get(key.format(o.created_at));
    if (!day || o.status === "cancelled") continue;
    day.sales += o.total;
    day.orders += 1;
    for (const i of o.items) {
      const b = burgers.get(i.slug) ?? { slug: i.slug, name: i.name, qty: 0 };
      b.qty += i.qty;
      burgers.set(i.slug, b);
    }
  }
  const current = days.at(-1);
  return {
    days,
    today: current,
    lastWeek: days.at(-8),
    average: current.orders ? Math.round(current.sales / current.orders) : 0,
    burgers: [...burgers.values()].sort((a, b) => b.qty - a.qty).slice(0, 6),
    latest: orders.slice(0, 6),
    hasSamples: orders.some((o) => o.sample),
  };
}
