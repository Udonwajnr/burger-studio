"use client";

import { Stepper } from "@/components/ui/Stepper";
import { changesText, linePrice, money, stackText } from "@/lib/menu";
import { setQty } from "@/lib/store";
import { BurgerPhoto } from "./BurgerPhoto";
import { useShop } from "./ShopProvider";

function Line({ burger, title, build, price, children }) {
  const changes = changesText(build);
  const stack = stackText(build);
  return (
    <li className="flex gap-4 py-4">
      <BurgerPhoto burger={burger} sizes="80px" className="size-20 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <h3 className="font-display leading-tight text-crust">{title}</h3>
          <p className="font-bold tabular-nums">{money(price)}</p>
        </div>
        {changes && <p className="mt-1 text-sm first-letter:uppercase">{changes}</p>}
        {stack && <p className="mt-1 text-sm">{stack}</p>}
        {children}
      </div>
    </li>
  );
}

export function BagLine({ line }) {
  const { extras } = useShop();
  const { item } = line;
  return (
    <Line burger={item} title={item.name} build={line} price={linePrice(line, extras) * line.qty}>
      <div className="mt-3 flex items-center gap-3">
        <Stepper value={line.qty} min={0} onChange={(q) => setQty(line.key, q)} label={item.name} />
        <button type="button" onClick={() => setQty(line.key, 0)} className="min-h-11 text-sm font-semibold underline underline-offset-4">
          Remove<span className="sr-only"> {item.name}</span>
        </button>
      </div>
    </Line>
  );
}

/** A line from a placed order, priced as it was on the day. */
export function OrderLine({ item }) {
  const { burgers, sides } = useShop();
  const burger = [...burgers, ...sides].find((b) => b.slug === item.slug) ?? { layers: item.layers };
  return <Line burger={burger} title={`${item.qty} × ${item.name}`} build={item} price={item.unitPrice * item.qty} />;
}
