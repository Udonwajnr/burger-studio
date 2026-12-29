import { changesText, stackText } from "@/lib/menu";
import { statusLabel } from "@/lib/order";
import { getAdmin } from "@/lib/server/auth";
import { allOrders } from "@/lib/server/orders";

// A leading apostrophe stops spreadsheets from running customer text as a formula.
const cell = (value) => {
  const s = String(value ?? "");
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};
const dollars = (cents) => (cents / 100).toFixed(2);

export async function GET() {
  if (!(await getAdmin())) return new Response("Sign in first", { status: 401 });
  const rows = [["Order", "Placed (UTC)", "Status", "Method", "Payment", "Name", "Phone", "Address", "Town or city", "Items", "Notes", "Subtotal", "Meal deal", "Code", "Code discount", "Delivery", "Total", "Sample"]];
  for (const o of allOrders()) {
    const items = o.items.map((i) => {
      const changes = [changesText(i), stackText(i)].filter(Boolean).join(". ");
      return `${i.qty} x ${i.name}${changes ? ` (${changes})` : ""}`;
    });
    rows.push([
      o.number, new Date(o.created_at).toISOString(), statusLabel(o.status, o.method), o.method, o.payment, o.name, o.phone, o.address, o.city,
      items.join("; "), o.notes, dollars(o.subtotal), dollars(o.mealDiscount), o.promo, dollars(o.discount), dollars(o.delivery), dollars(o.total), o.sample ? "Yes" : "",
    ]);
  }
  return new Response(`\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "no-store" },
  });
}
