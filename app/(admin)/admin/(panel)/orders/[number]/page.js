import { notFound } from "next/navigation";
import { NEXT } from "@/components/admin/OrderTicket";
import { PrintButton } from "@/components/admin/PrintButton";
import { StatusButton } from "@/components/admin/StatusButton";
import { PageHead, Panel, SampleTag, StatusPill } from "@/components/admin/ui";
import { Totals } from "@/components/shop/Totals";
import { changesText, money, stackText } from "@/lib/menu";
import { statusLabel } from "@/lib/order";
import { phoneHref } from "@/lib/site";
import { requireAdmin } from "@/lib/server/auth";
import { readOrder } from "@/lib/server/orders";
import { timeFormatter } from "@/lib/server/time";

export const metadata = { title: "Order" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function OrderPage({ params }) {
  await requireAdmin();
  const { number } = await params;
  const order = readOrder(number);
  if (!order) notFound();
  const time = timeFormatter();
  const next = NEXT[order.status];

  return (
    <>
      <PageHead title={`Order ${order.number}`}>
        <PrintButton />
        {next && (
          <StatusButton number={order.number} status="cancelled" variant="outline" confirmText={`Cancel order ${order.number}? The customer will see it as cancelled.`}>
            Cancel order
          </StatusButton>
        )}
        {next ? <StatusButton number={order.number} status={next.status}>{next.label(order.method)}</StatusButton>
          : <StatusButton number={order.number} status="new" variant="outline">Reopen order</StatusButton>}
      </PageHead>
      <p className="mb-4 hidden font-display text-3xl print:block">Order {order.number}</p>
      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Items" action={<StatusPill status={order.status} method={order.method} />}>
          <ul className="divide-y-2 divide-crust/10">
            {order.items.map((i) => {
              const changes = changesText(i);
              const stack = stackText(i);
              return (
                <li key={i.id} className="flex justify-between gap-4 py-3">
                  <div>
                    <p className="text-lg font-bold">{i.qty} × {i.name}</p>
                    {changes && <p className="font-semibold text-crust first-letter:uppercase">{changes}</p>}
                    {stack && <p className="mt-1 rounded-lg border-2 border-crust/25 px-2.5 py-1.5">{stack}</p>}
                  </div>
                  <p className="tabular-nums">{money(i.unitPrice * i.qty)}</p>
                </li>
              );
            })}
          </ul>
          {order.notes && <p className="my-4 rounded-lg bg-cheese/40 px-4 py-3"><strong>Notes:</strong> {order.notes}</p>}
          <div className="border-t-2 border-crust/10 pt-4"><Totals totals={order} method={order.method} /></div>
        </Panel>
        <div className="space-y-4">
          <Panel title="Customer" action={order.sample ? <SampleTag /> : null}>
            <p className="font-bold">{order.name}</p>
            <p><a href={phoneHref(order.phone)} className="underline underline-offset-4">{order.phone}</a></p>
            {order.method === "delivery" && <p className="mt-2">{order.address}<br />{order.city}</p>}
            <p className="mt-3">
              {order.method === "delivery" ? "Delivery" : "Pickup"}. Paying by {order.payment} {order.method === "delivery" ? "on delivery" : "at pickup"}.
            </p>
          </Panel>
          <Panel title="History" className="print:hidden">
            <ol className="space-y-3">
              {order.events.map((e) => (
                <li key={e.id} className="flex justify-between gap-4">
                  <span><strong>{e.status === "new" ? "Placed" : statusLabel(e.status, order.method)}</strong>{e.by && ` by ${e.by}`}</span>
                  <span className="whitespace-nowrap tabular-nums">{time(e.at)}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
