import Link from "next/link";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { SalesChart } from "@/components/admin/SalesChart";
import { SampleOrders } from "@/components/admin/SampleOrders";
import { Btn, PageHead, Panel } from "@/components/admin/ui";
import { money } from "@/lib/menu";
import { requireAdmin } from "@/lib/server/auth";
import { activeOrders } from "@/lib/server/orders";
import { readDashboard } from "@/lib/server/reports";
import { readSettings } from "@/lib/server/shop";
import { timeFormatter } from "@/lib/server/time";

export const metadata = { title: "Dashboard" };

function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl bg-paper p-5">
      <dt className="font-semibold">{label}</dt>
      <dd className="mt-1 text-3xl font-bold text-crust">{value}</dd>
      <dd className="mt-1 text-sm">{note}</dd>
    </div>
  );
}

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function DashboardPage() {
  await requireAdmin();
  const { days, today, lastWeek, average, burgers, latest, hasSamples } = readDashboard();
  const active = activeOrders();
  const waiting = active.filter((o) => o.status === "new").length;
  const { accepting } = readSettings();
  const most = burgers[0]?.qty ?? 1;

  return (
    <>
      <PageHead title="Dashboard"><Btn href="/admin/orders">Open the kitchen board</Btn></PageHead>
      {!accepting && (
        <p className="mb-5 rounded-xl bg-char px-5 py-4 font-semibold text-cream">
          Online orders are paused. <Link href="/admin/settings" className="underline underline-offset-4">Turn them back on in settings</Link>.
        </p>
      )}
      {hasSamples && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-crust/25 px-5 py-3">
          <p>These figures include sample orders.</p>
          <SampleOrders present />
        </div>
      )}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales today" value={money(today.sales)} note={`${money(lastWeek.sales)} all day last ${today.full.split(",")[0]}`} />
        <Stat label="Orders today" value={today.orders} note={`${lastWeek.orders} all day last ${today.full.split(",")[0]}`} />
        <Stat label="Average order today" value={average ? money(average) : "None yet"} note="After discounts, with delivery" />
        <Stat label="In progress now" value={active.length} note={waiting ? `${waiting} waiting to start` : "Nothing waiting to start"} />
      </dl>

      {latest.length ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          <Panel title="Sales, last 14 days" className="xl:col-span-2"><SalesChart days={days} /></Panel>
          <Panel title="Most ordered, last 14 days">
            <ol className="space-y-4">
              {burgers.map((b) => (
                <li key={b.slug}>
                  <div className="mb-1 flex justify-between gap-3"><span className="font-semibold">{b.name}</span><span className="tabular-nums">{b.qty}</span></div>
                  <div className="h-2.5 rounded-r bg-crust" style={{ width: `${(b.qty / most) * 100}%` }} aria-hidden />
                </li>
              ))}
            </ol>
          </Panel>
          <Panel title="Latest orders" className="xl:col-span-3" action={<Link href="/admin/orders/all" className="font-semibold text-crust underline underline-offset-4">See all</Link>}>
            <OrdersTable orders={latest} time={timeFormatter()} />
          </Panel>
        </div>
      ) : (
        <Panel className="mt-4">
          <h2 className="font-display text-2xl text-crust">No orders in the last two weeks</h2>
          <p className="mb-5 mt-2 max-w-[60ch]">Orders from the shop show up here straight away. To see how the admin looks when it&apos;s busy, load some sample orders. They&apos;re labelled, and you can remove them with one click.</p>
          <SampleOrders present={false} />
        </Panel>
      )}
    </>
  );
}
