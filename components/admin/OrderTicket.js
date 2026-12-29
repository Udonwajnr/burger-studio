import Link from "next/link";
import { changesText, money, stackText } from "@/lib/menu";
import { StatusButton } from "./StatusButton";
import { SampleTag } from "./ui";

export const NEXT = {
  new: { status: "cooking", label: () => "Start cooking" },
  cooking: { status: "ready", label: (method) => (method === "pickup" ? "Ready to collect" : "Send out") },
  ready: { status: "done", label: (method) => (method === "pickup" ? "Collected" : "Delivered") },
};

const waited = (minutes) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`);

export function OrderTicket({ order, minutes }) {
  const next = NEXT[order.status];
  return (
    <li className="rounded-xl bg-paper p-4">
      <div className="flex items-baseline justify-between gap-2">
        <Link href={`/admin/orders/${order.number}`} className="font-display text-xl text-crust underline-offset-4 hover:underline">
          {order.number}
        </Link>
        <span className="font-semibold tabular-nums">{waited(minutes)}</span>
      </div>
      <p className="mt-0.5 flex flex-wrap items-center gap-2">
        {order.name}, {order.method} {order.sample ? <SampleTag /> : null}
      </p>
      <ul className="mt-3 space-y-2 border-t-2 border-crust/10 pt-3">
        {order.items.map((i) => {
          const changes = changesText(i);
          const stack = stackText(i);
          return (
            <li key={i.id}>
              <p className="font-bold">{i.qty} × {i.name}</p>
              {changes && <p className="font-semibold text-crust first-letter:uppercase">{changes}</p>}
              {stack && <p className="mt-1 rounded-lg border-2 border-crust/25 px-2.5 py-1.5">{stack}</p>}
            </li>
          );
        })}
      </ul>
      {order.notes && <p className="mt-3 rounded-lg bg-cheese/40 px-3 py-2">{order.notes}</p>}
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="tabular-nums">{money(order.total)}, {order.payment}</span>
        <StatusButton number={order.number} status={next.status}>{next.label(order.method)}</StatusButton>
      </div>
    </li>
  );
}
