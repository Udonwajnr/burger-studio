import { money } from "@/lib/menu";

export function Totals({ totals, method = "delivery", freeFrom }) {
  const { subtotal, mealDiscount, discount, delivery, total, promo } = totals;
  const row = "flex justify-between";
  return (
    <dl className="space-y-2">
      <div className={row}><dt>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
      {mealDiscount > 0 && (
        <div className={row}><dt>Meal deal</dt><dd className="tabular-nums">−{money(mealDiscount)}</dd></div>
      )}
      {discount > 0 && (
        <div className={row}><dt>Code {promo}</dt><dd className="tabular-nums">−{money(discount)}</dd></div>
      )}
      {method === "delivery" && (
        <div className={row}><dt>Delivery</dt><dd className="tabular-nums">{delivery ? money(delivery) : "Free"}</dd></div>
      )}
      <div className={`${row} items-baseline pt-2 font-display text-xl text-crust`}>
        <dt>Total</dt><dd>{money(total)}</dd>
      </div>
      {method === "delivery" && delivery > 0 && freeFrom && (
        <p className="text-sm">Spend {money(freeFrom - (subtotal - mealDiscount - discount))} more for free delivery.</p>
      )}
    </dl>
  );
}
