import Link from "next/link";
import { money } from "@/lib/menu";
import { countItems } from "@/lib/order";
import { SampleTag, StatusPill } from "./ui";

export function OrdersTable({ orders, time }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[40rem]">
        <thead>
          <tr className="border-b-2 border-crust/20 text-left">
            {["Order", "Placed", "Customer", "Burgers", "Status"].map((h) => <th key={h} scope="col" className="py-2 pr-4">{h}</th>)}
            <th scope="col" className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-crust/10">
              <td className="py-3 pr-4">
                <Link href={`/admin/orders/${o.number}`} className="font-bold text-crust underline underline-offset-4">{o.number}</Link>
              </td>
              <td className="whitespace-nowrap py-3 pr-4 tabular-nums">{time(o.created_at)}</td>
              <td className="py-3 pr-4">{o.name} {o.sample ? <SampleTag /> : null}</td>
              <td className="py-3 pr-4 tabular-nums">{countItems(o.items)}</td>
              <td className="py-3 pr-4"><StatusPill status={o.status} method={o.method} /></td>
              <td className="py-3 text-right font-semibold tabular-nums">{money(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
