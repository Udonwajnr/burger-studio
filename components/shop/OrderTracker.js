"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { phoneHref } from "@/lib/site";
import { addLines, useStore } from "@/lib/store";
import { OrderLine } from "./BagLine";
import { BurgerStack } from "./BurgerStack";
import { EmptyState } from "./EmptyState";
import { useShop } from "./ShopProvider";
import { Totals } from "./Totals";

const POLL = 5000;

// `built` is how much of the burger is stacked on screen at each stage.
const STAGES = {
  delivery: [
    { status: "new", title: "Order received", text: "The kitchen has your ticket.", built: 0 },
    { status: "cooking", title: "On the grill", text: "Your burger is being cooked and stacked.", built: 0.65 },
    { status: "ready", title: "On its way", text: "The rider has your food and is heading over.", built: 1 },
    { status: "done", title: "Delivered", text: "It's at your door. Eat it while it's hot.", built: 1 },
  ],
  pickup: [
    { status: "new", title: "Order received", text: "The kitchen has your ticket.", built: 0 },
    { status: "cooking", title: "On the grill", text: "Your burger is being cooked and stacked.", built: 0.65 },
    { status: "ready", title: "Ready to collect", text: "Give us your name at the counter.", built: 1 },
    { status: "done", title: "Collected", text: "Thanks for coming by. Eat it while it's hot.", built: 1 },
  ],
};
const CANCELLED = { status: "cancelled", title: "Cancelled", text: "This order was cancelled. Call us if that's a surprise.", built: 0 };

/** Follows an order until it's finished. `order` is undefined while loading and null if it doesn't exist. */
function useOrder(token) {
  const [result, setResult] = useState({});
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!token) return;
    let timer;
    const abort = new AbortController();
    async function load() {
      let finished = false;
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, { signal: abort.signal });
        if (res.status !== 404 && !res.ok) throw new Error();
        const order = res.ok ? await res.json() : null;
        setResult({ token, order });
        setOffline(false);
        finished = !order || order.status === "done" || order.status === "cancelled";
      } catch {
        if (abort.signal.aborted) return;
        setOffline(true);
      }
      if (!finished) timer = setTimeout(load, POLL);
    }
    load();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [token]);

  return { order: result.token === token ? result.order : undefined, offline };
}

/** Reveals layers one by one up to `target`, so the burger visibly gets built. */
function useLayerCount(target) {
  const [count, setCount] = useState(1);
  useEffect(() => {
    if (count === target) return;
    const timer = setTimeout(() => setCount((c) => (c < target ? c + 1 : target)), 380);
    return () => clearTimeout(timer);
  }, [count, target]);
  return count;
}

export function OrderTracker() {
  const { ready, orderToken } = useStore();
  const { order, offline } = useOrder(orderToken);

  if (ready && (!orderToken || order === null)) {
    return <EmptyState title="No order to track" text="Once you've ordered, you can follow it here." />;
  }
  if (!order) {
    return (
      <div className="flex min-h-svh items-end bg-cheese px-5 pb-16 md:px-10 lg:pl-16" role="status">
        <p className="display text-4xl text-crust">{offline ? "Can't reach the shop. Trying again." : "Finding your order"}</p>
      </div>
    );
  }
  return <Tracked key={order.number} order={order} offline={offline} />;
}

function Tracked({ order, offline }) {
  const { settings } = useShop();
  const stages = STAGES[order.method];
  const cancelled = order.status === "cancelled";
  const current = stages.findIndex((s) => s.status === order.status);
  const { title, text, built } = cancelled ? CANCELLED : stages[current];

  // The first burger in the order is stacked on screen as the kitchen works.
  const first = order.items.find((i) => i.layers.length) ?? { layers: [] };
  const count = useLayerCount(Math.max(1, Math.round(built * first.layers.length)));

  return (
    <div>
      <section className="grid bg-cheese lg:min-h-svh lg:grid-cols-2">
        <div className="flex flex-col justify-end px-5 pb-12 pt-8 md:px-10 lg:pb-16 lg:pl-16 lg:pt-32">
          <p className="font-semibold">Order {order.number} for {order.name}</p>
          <div role="status">
            <h1 className="display mt-3 text-[clamp(3rem,7.5vw,7.5rem)] text-crust">{title}</h1>
            <p className="mt-4 text-xl font-medium">{text}</p>
          </div>
          {!cancelled && (
            <ol className="mt-10 space-y-3">
              {stages.map((s, i) => (
                <li key={s.title} aria-current={i === current ? "step" : undefined} className={`flex items-center gap-3 font-semibold ${i > current ? "opacity-60" : ""}`}>
                  <span className={`grid size-7 place-items-center rounded-full border-2 border-crust ${i <= current ? "bg-crust text-cheese" : ""}`}>
                    {i <= current && <Check size={16} strokeWidth={4} aria-hidden />}
                  </span>
                  {s.title}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-8 max-w-[44ch]">
            {offline ? "We've lost the connection, so this may be out of date. Trying again." : <>
              Something wrong? Call us on <a href={phoneHref(settings.phone)} className="whitespace-nowrap font-semibold underline underline-offset-4">{settings.phone}</a>.
            </>}
          </p>
        </div>
        <div className="flex min-h-[46svh] items-end justify-center pt-24 [--fit:32svh] [container-type:inline-size] max-lg:order-first lg:items-center lg:pt-0 lg:[--fit:60svh]">
          {first.layers.length > 0 && <BurgerStack ids={first.layers.slice(0, count)} maxHeight="var(--fit)" maxWidth="62cqw" label={`${first.name}, ${count} of ${first.layers.length} layers stacked`} />}
        </div>
      </section>

      <section className="grid gap-12 px-5 py-20 md:px-10 lg:grid-cols-2 lg:px-16">
        <div>
          <h2 className="font-display text-2xl text-crust">What you ordered</h2>
          <ul className="divide-y-2 divide-crust/15">
            {order.items.map((item) => <OrderLine key={item.id} item={item} />)}
          </ul>
          <Button variant="outline" onClick={() => addLines(order.items)} className="mt-4">Order these again</Button>
        </div>
        <div className="space-y-8">
          <div>
            <h2 className="mb-3 font-display text-2xl text-crust">{order.method === "pickup" ? "Collecting" : "Going to"}</h2>
            <p>{order.name}<br />{order.phone}</p>
            {order.method === "delivery" && <p>{order.address}<br />{order.city}</p>}
            {order.notes && <p className="mt-3">Notes: {order.notes}</p>}
          </div>
          <div>
            <Totals totals={order} method={order.method} />
            <p className="mt-2">{order.payment === "cash" ? "Cash" : "Card"} {order.method === "pickup" ? "at pickup" : "on delivery"}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
