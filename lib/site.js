// The brand. Contact details, hours and fees are edited in /admin/settings.
export const SITE = {
  name: "Burger Studio",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const at = (h, m = 0) => h * 60 + m;

/** What a new database starts with. Placeholders until changed in the admin. */
export const DEFAULT_SETTINGS = {
  phone: "(555) 010-0142",
  email: "hello@burgerstudio.example",
  street: "12 Example Street",
  city: "Your City",
  instagram: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/",
  facebook: "https://www.facebook.com/",
  timeZone: "America/New_York",
  accepting: true,
  onlyWhenOpen: false,
  deliveryFee: 350,
  freeDeliveryFrom: 4000,
  buildEnabled: true,
  // A build-your-own burger starts here, buns included. Each layer adds its price as an extra.
  buildBase: 600,
  mealEnabled: true,
  // Taken off for every burger, chips and drink bought together.
  mealOff: 250,
  // Minutes after midnight, Monday first.
  hours: [
    { open: at(11, 30), close: at(21), closed: false },
    { open: at(11, 30), close: at(21), closed: false },
    { open: at(11, 30), close: at(21), closed: false },
    { open: at(11, 30), close: at(22), closed: false },
    { open: at(11, 30), close: at(23), closed: false },
    { open: at(12), close: at(23), closed: false },
    { open: at(12), close: at(20), closed: false },
  ],
};

export const phoneHref = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export function clock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 || h === 24 ? "am" : "pm"}`;
}

/** Day index (Monday is 0) and minutes after midnight, in the shop's own time zone. */
function shopTime(date, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone, weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(date).map((p) => [p.type, p.value]),
  );
  return { day: DAYS.indexOf(parts.weekday), minutes: at(+parts.hour, +parts.minute) };
}

export function openStatus(date, { hours, timeZone }) {
  const { day, minutes } = shopTime(date, timeZone);
  const today = hours[day];
  if (!today.closed && minutes >= today.open && minutes < today.close) {
    return { day, open: true, text: `Open now until ${clock(today.close)}` };
  }
  for (let ahead = 0; ahead < 8; ahead++) {
    const next = hours[(day + ahead) % 7];
    if (next.closed || (ahead === 0 && minutes >= today.open)) continue;
    const when = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : DAYS[(day + ahead) % 7];
    return { day, open: false, text: `Closed now. Opens ${when} at ${clock(next.open)}` };
  }
  return { day, open: false, text: "Closed for now" };
}
