import Link from "next/link";
import { Btn, PageHead, Panel, inputClass } from "@/components/admin/ui";
import { money } from "@/lib/menu";
import { requireAdmin } from "@/lib/server/auth";
import { listCustomers } from "@/lib/server/orders";
import { timeFormatter } from "@/lib/server/time";

export const metadata = { title: "Customers" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function CustomersPage({ searchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const customers = listCustomers(q);
  const time = timeFormatter();
  return (
    <>
      <PageHead title="Customers" />
      <Panel>
        <form key={q} className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input type="search" name="q" defaultValue={q} aria-label="Search customers" placeholder="Name or phone" className={inputClass} />
          <Btn type="submit">Search</Btn>
        </form>
        {customers.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[42rem]">
              <thead>
                <tr className="border-b-2 border-crust/20 text-left">
                  <th scope="col" className="py-2 pr-4">Name</th><th scope="col" className="py-2 pr-4">Phone</th><th scope="col" className="py-2 pr-4">Last address</th>
                  <th scope="col" className="py-2 pr-4">Last order</th><th scope="col" className="py-2 pr-4 text-right">Orders</th><th scope="col" className="py-2 text-right">Spent</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.phone_key} className="border-b border-crust/10">
                    <td className="py-3 pr-4"><Link href={`/admin/orders/all?q=${encodeURIComponent(c.phone)}`} className="font-bold text-crust underline underline-offset-4">{c.name}</Link></td>
                    <td className="whitespace-nowrap py-3 pr-4 tabular-nums">{c.phone}</td>
                    <td className="py-3 pr-4">{c.address ? `${c.address}, ${c.city}` : "Pickup"}</td>
                    <td className="whitespace-nowrap py-3 pr-4 tabular-nums">{time(c.last_order)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{c.orders}</td>
                    <td className="py-3 text-right font-semibold tabular-nums">{money(c.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="py-6">{q ? "No customers match that search." : "Customers show up here after their first order."}</p>}
      </Panel>
    </>
  );
}
