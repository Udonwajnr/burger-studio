import { LiveRefresh } from "@/components/admin/LiveRefresh";
import { OrderTicket } from "@/components/admin/OrderTicket";
import { Btn, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { activeOrders } from "@/lib/server/orders";

export const metadata = { title: "Kitchen board" };

const COLUMNS = [
  { status: "new", title: "New", empty: "No new orders." },
  { status: "cooking", title: "On the grill", empty: "Nothing cooking." },
  { status: "ready", title: "Ready or on the way", empty: "Nothing out." },
];

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function BoardPage() {
  await requireAdmin();
  const orders = activeOrders();
  // The page is rendered per request, after reading the session cookie.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  return (
    <>
      <PageHead title="Kitchen board">
        <LiveRefresh latest={Math.max(0, ...orders.map((o) => o.id))} />
        <Btn href="/admin/orders/all" variant="outline">All orders</Btn>
      </PageHead>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        {COLUMNS.map(({ status, title, empty }) => {
          const list = orders.filter((o) => o.status === status);
          return (
            <section key={status} aria-label={title}>
              <h2 className="mb-3 flex items-center justify-between border-b-4 border-crust pb-2 text-lg font-bold text-crust">
                {title} <span className="tabular-nums">{list.length}</span>
              </h2>
              {list.length ? (
                <ul className="space-y-3">
                  {list.map((o) => <OrderTicket key={o.id} order={o} minutes={Math.floor((now - o.created_at) / 60000)} />)}
                </ul>
              ) : <p className="py-3">{empty}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
