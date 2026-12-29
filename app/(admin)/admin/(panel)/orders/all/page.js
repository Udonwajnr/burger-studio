import { OrdersTable } from "@/components/admin/OrdersTable";
import { Btn, PageHead, Panel, inputClass } from "@/components/admin/ui";
import { STATUSES } from "@/lib/order";
import { requireAdmin } from "@/lib/server/auth";
import { PAGE_SIZE, searchOrders } from "@/lib/server/orders";
import { timeFormatter } from "@/lib/server/time";

export const metadata = { title: "All orders" };

const NAMES = { new: "New", cooking: "On the grill", ready: "Ready or on the way", done: "Finished", cancelled: "Cancelled" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function AllOrdersPage({ searchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const status = STATUSES.includes(params.status) ? params.status : "";
  const page = Math.min(100000, Math.max(1, Math.floor(Number(params.page)) || 1));
  const { orders, count } = searchOrders({ q, status, page });
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const link = (n) => `/admin/orders/all?${new URLSearchParams({ q, status, page: n })}`;

  return (
    <>
      <PageHead title="All orders">
        <a href="/admin/export" download className="inline-flex min-h-11 items-center rounded-lg border-2 border-crust/30 px-4 font-semibold text-crust hover:border-crust">Download as CSV</a>
        <Btn href="/admin/orders" variant="outline">Kitchen board</Btn>
      </PageHead>
      <Panel>
        <form key={`${q}|${status}`} className="mb-5 grid gap-3 sm:grid-cols-[1fr_14rem_auto]">
          <input type="search" name="q" defaultValue={q} aria-label="Search orders" placeholder="Name, phone or order number" className={inputClass} />
          <select name="status" defaultValue={status} aria-label="Status" className={inputClass}>
            <option value="">Any status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{NAMES[s]}</option>)}
          </select>
          <Btn type="submit">Search</Btn>
        </form>
        {orders.length ? <OrdersTable orders={orders} time={timeFormatter()} /> : <p className="py-6">{q || status ? "No orders match that search." : "No orders yet."}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="tabular-nums">{count} {count === 1 ? "order" : "orders"}, page {Math.min(page, pages)} of {pages}</p>
          <div className="flex gap-2">
            {page > 1 && <Btn href={link(page - 1)} variant="outline">Newer</Btn>}
            {page < pages && <Btn href={link(page + 1)} variant="outline">Older</Btn>}
          </div>
        </div>
      </Panel>
    </>
  );
}
