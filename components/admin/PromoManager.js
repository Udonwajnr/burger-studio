"use client";

import { useRef, useState, useTransition } from "react";
import { deletePromo, savePromo, setPromoActive } from "@/app/(admin)/admin/actions";
import { money } from "@/lib/menu";
import { promoText } from "@/lib/order";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus, Labelled, Panel, inputClass } from "./ui";

const BLANK = { code: "", kind: "percent", percent: "10", amount: "5.00", min: "0.00", shown: true };
const toForm = (p) => ({
  code: p.code, kind: p.kind, min: toDollars(p.min), shown: p.shown,
  percent: p.kind === "percent" ? String(p.value) : BLANK.percent,
  amount: p.kind === "amount" ? toDollars(p.value) : BLANK.amount,
});

export function PromoManager({ promos }) {
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [state, setState] = useState({});
  const [pending, start] = useTransition();
  const codeInput = useRef(null);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setState({});
  };
  function open(promo) {
    setEditing(promo?.code ?? null);
    setForm(promo ? toForm(promo) : BLANK);
    setState({});
    if (promo) codeInput.current.focus();
  }

  function submit(e) {
    e.preventDefault();
    start(async () => {
      const result = await savePromo(editing, {
        code: form.code, kind: form.kind, shown: form.shown, min: toCents(form.min),
        value: form.kind === "percent" ? Number(form.percent) : toCents(form.amount),
      });
      if (result.saved) open(null);
      setState(result);
    });
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.6fr_1fr]">
      <Panel title="Codes">
        <ul className="divide-y-2 divide-crust/10">
          {promos.map((p) => (
            <li key={p.code} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="min-w-48 flex-1">
                <p className="text-lg font-bold text-crust">{p.code}</p>
                <p>{promoText(p)}{p.min > 0 && `, from ${money(p.min)}`}</p>
                <p className="text-sm">{p.uses === 1 ? "Used once" : `Used ${p.uses} times`}. {p.shown ? "Advertised on the home page." : "Only for people you give it to."}</p>
              </div>
              <Switch checked={p.active} onChange={(on) => start(() => setPromoActive(p.code, on))}>
                <span className="w-8">{p.active ? "On" : "Off"}<span className="sr-only">: {p.code}</span></span>
              </Switch>
              <Btn variant="outline" onClick={() => open(p)}>Edit<span className="sr-only"> {p.code}</span></Btn>
              <Btn variant="plain" disabled={pending} onClick={() => window.confirm(`Delete ${p.code}? Past orders keep their discount.`) && start(async () => { await deletePromo(p.code); if (editing === p.code) open(null); })}>
                Delete<span className="sr-only"> {p.code}</span>
              </Btn>
            </li>
          ))}
        </ul>
        {!promos.length && <p className="py-2">No codes yet. Add one to give customers a reason to order.</p>}
      </Panel>
      <Panel title={editing ? `Edit ${editing}` : "Add a code"}>
        <form onSubmit={submit} className="space-y-4">
          <Labelled label="Code" hint="Letters and numbers. Customers type this at checkout."><input ref={codeInput} required maxLength={20} autoComplete="off" value={form.code} onChange={(e) => set({ code: e.target.value })} className={`${inputClass} uppercase`} /></Labelled>
          <Labelled label="What it gives">
            <select value={form.kind} onChange={(e) => set({ kind: e.target.value })} className={inputClass}>
              <option value="percent">A percentage off</option>
              <option value="amount">Money off</option>
              <option value="second">Second burger half price</option>
              <option value="delivery">Free delivery</option>
            </select>
          </Labelled>
          {form.kind === "percent" && <Labelled label="Percentage off"><input inputMode="numeric" required value={form.percent} onChange={(e) => set({ percent: e.target.value })} className={inputClass} /></Labelled>}
          {form.kind === "amount" && <Labelled label="Amount off"><MoneyInput required value={form.amount} onChange={(amount) => set({ amount })} /></Labelled>}
          <Labelled label="Minimum spend" hint="Use 0 for none."><MoneyInput required value={form.min} onChange={(min) => set({ min })} /></Labelled>
          <Switch checked={form.shown} onChange={(shown) => set({ shown })}>Advertise it on the home page</Switch>
          <div className="flex flex-wrap items-center gap-2">
            <Btn type="submit" disabled={pending}>{editing ? "Save code" : "Add code"}</Btn>
            {editing && <Btn variant="plain" onClick={() => open(null)}>Stop editing</Btn>}
          </div>
          <FormStatus state={state} savedText="Saved. The shop is up to date." />
        </form>
      </Panel>
    </div>
  );
}
