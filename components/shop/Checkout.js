"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { money } from "@/lib/menu";
import { checkCode, submitOrder } from "@/app/(shop)/actions";
import { orderPlaced, setPromo } from "@/lib/store";
import { BagLine } from "./BagLine";
import { ClosedNotice } from "./ClosedNotice";
import { EmptyState } from "./EmptyState";
import { Field } from "./Field";
import { PromoField } from "./PromoField";
import { useBag, useShop } from "./ShopProvider";
import { Totals } from "./Totals";

const EMPTY = { name: "", phone: "", address: "", city: "", notes: "" };

function validate(form, method) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your name so we know who to ask for.";
  if (form.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a phone number the rider can call.";
  if (method === "delivery") {
    if (!form.address.trim()) errors.address = "Enter the street and house number.";
    if (!form.city.trim()) errors.city = "Enter your town or city.";
  }
  return errors;
}

function Choice({ name, value, current, onChange, title, text }) {
  return (
    <label className="flex flex-1 cursor-pointer gap-3 rounded-xl border-2 border-crust/30 p-4 transition-colors has-checked:border-crust has-checked:bg-cheese has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} className="mt-0.5 size-5 shrink-0 accent-crust" />
      <span>
        <span className="block font-bold">{title}</span>
        <span className="block text-[0.95rem]">{text}</span>
      </span>
    </label>
  );
}

export function Checkout() {
  const router = useRouter();
  const { ready, lines, promo, totals: getTotals } = useBag();
  const { settings } = useShop();
  const [method, setMethod] = useState("delivery");
  const [payment, setPayment] = useState("card");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const lock = useRef(false);

  if (!ready) return <div className="min-h-svh" />;
  if (!lines.length) {
    return <EmptyState title="Your bag is empty" text="Add something first, then come back here to check out." />;
  }

  const totals = getTotals(method);
  const place = method === "pickup" ? "at pickup" : "on delivery";

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });

  async function submit(e) {
    e.preventDefault();
    const found = validate(form, method);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.elements[first].focus();
      return;
    }
    // State updates too late to stop a fast double click, so a ref guards the order.
    if (lock.current) return;
    lock.current = true;
    setSending(true);
    setProblem("");
    try {
      const result = await submitOrder({
        ...form, method, payment, promo: promo?.code ?? null,
        lines: lines.map(({ slug, removed, extras, stack, qty }) => ({ slug, removed, extras, stack, qty })),
        expectedTotal: totals.total,
      });
      if (result.token) {
        orderPlaced(result.token);
        setForm(EMPTY);
        router.push("/order");
      } else {
        setProblem(result.error);
        if (result.stale) {
          if (promo) setPromo(await checkCode(promo.code));
          router.refresh();
        }
      }
    } catch {
      setProblem("We couldn't reach the shop. Check your connection and try again.");
    } finally {
      lock.current = false;
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="lg:grid lg:grid-cols-[1.3fr_1fr]">
      <div className="px-5 pb-16 pt-32 md:px-10 md:pt-40 lg:px-16">
        <h1 className="display text-[clamp(3rem,8vw,7rem)] text-crust">Checkout</h1>

        <fieldset className="mt-10">
          <legend className="mb-4 font-display text-xl text-crust">How do you want it?</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Choice name="method" value="delivery" current={method} onChange={setMethod} title="Delivery" text="We bring it to your door." />
            <Choice name="method" value="pickup" current={method} onChange={setMethod} title="Pickup" text="Collect it from us, no fee." />
          </div>
        </fieldset>

        <fieldset className="mt-10">
          <legend className="mb-4 font-display text-xl text-crust">{method === "delivery" ? "Where's it going?" : "Who's collecting?"}</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" autoComplete="name" {...field("name")} />
            <Field label="Phone" type="tel" autoComplete="tel" {...field("phone")} />
            {method === "delivery" && (
              <>
                <Field label="Street address" autoComplete="street-address" {...field("address")} />
                <Field label="Town or city" autoComplete="address-level2" {...field("city")} />
              </>
            )}
            <Field label="Notes for the kitchen or rider (optional)" multiline className="sm:col-span-2" hint="Tell us about any allergies here." {...field("notes")} />
          </div>
        </fieldset>

        <fieldset className="mt-10">
          <legend className="mb-4 font-display text-xl text-crust">How will you pay?</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Choice name="payment" value="card" current={payment} onChange={setPayment} title={`Card ${place}`} text="Tap or insert when you get your food." />
            <Choice name="payment" value="cash" current={payment} onChange={setPayment} title={`Cash ${place}`} text="Exact change helps." />
          </div>
        </fieldset>
      </div>

      <div className="bg-paper px-5 pb-16 pt-12 md:px-10 lg:pt-40">
        <div className="lg:sticky lg:top-28">
          <h2 className="font-display text-xl text-crust">Your order</h2>
          <ul className="mb-4 divide-y-2 divide-crust/15">
            {lines.map((line) => <BagLine key={line.key} line={line} />)}
          </ul>
          <PromoField method={method} />
          <div className="mt-6"><Totals totals={totals} method={method} freeFrom={settings.freeDeliveryFrom} /></div>
          <div className="mt-6"><ClosedNotice /></div>
          <p role="alert" className="font-bold text-crust">{problem}</p>
          <Button type="submit" disabled={sending || !settings.accepting} className="mt-4 w-full">
            {sending ? "Placing your order" : `Place order, ${money(totals.total)}`}
          </Button>
        </div>
      </div>
    </form>
  );
}
