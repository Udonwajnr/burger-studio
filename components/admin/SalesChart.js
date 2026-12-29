"use client";

import { useState } from "react";
import { money } from "@/lib/menu";

/** A round step above the biggest bar, so the axis reads in whole dollars. */
function axisTop(max) {
  const dollars = Math.max(max / 100, 10);
  const size = 10 ** Math.floor(Math.log10(dollars));
  return [1, 2, 4, 5, 10].map((n) => n * size).find((n) => n >= dollars) * 100;
}

export function SalesChart({ days }) {
  const [active, setActive] = useState(null);
  const top = axisTop(Math.max(...days.map((d) => d.sales)));
  const shown = days[active];

  return (
    <figure>
      <p className="mb-3 min-h-6" aria-hidden>
        {shown ? <><strong>{money(shown.sales)}</strong> from {shown.orders} {shown.orders === 1 ? "order" : "orders"} on {shown.full}</> : "Point at a day to see its total."}
      </p>
      <div className="grid grid-cols-[auto_1fr] gap-x-3" aria-hidden>
        <div className="flex h-52 flex-col justify-between text-right text-sm tabular-nums">
          {[1, 0.5, 0].map((f) => <span key={f} className="-my-2.5">${((top * f) / 100).toLocaleString("en-US")}</span>)}
        </div>
        <div className="relative h-52" onMouseLeave={() => setActive(null)}>
          {[0, 50, 100].map((y) => <div key={y} className="absolute inset-x-0 h-px bg-crust/15" style={{ top: `${y}%` }} />)}
          <div className="absolute inset-0 flex">
            {days.map((d, i) => (
              <div key={d.key} className="flex h-full flex-1 items-end justify-center" onMouseEnter={() => setActive(i)} onTouchStart={() => setActive(i)}>
                <div
                  className={`w-[68%] max-w-6 rounded-t transition-colors ${active === null || active === i ? "bg-crust" : "bg-crust/40"}`}
                  style={{ height: `${(d.sales / top) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        <span />
        <div className="mt-2 flex text-sm tabular-nums">
          {days.map((d, i) => <span key={d.key} className={`flex-1 text-center ${i % 2 ? "" : "max-sm:invisible"} ${i === days.length - 1 ? "font-bold" : ""}`}>{d.label}</span>)}
        </div>
      </div>
      <details className="mt-4">
        <summary className="font-semibold text-crust">Show as a table</summary>
        <table className="mt-2 w-full">
          <caption className="sr-only">Sales by day</caption>
          <thead><tr className="text-left"><th scope="col" className="py-1">Day</th><th scope="col" className="text-right">Orders</th><th scope="col" className="text-right">Sales</th></tr></thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.key} className="border-t border-crust/15"><td className="py-1">{d.full}</td><td className="text-right tabular-nums">{d.orders}</td><td className="text-right tabular-nums">{money(d.sales)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
