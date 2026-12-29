"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { saveExtras } from "@/app/(admin)/admin/actions";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus } from "./ui";

export function ExtrasForm({ extras }) {
  const [rows, setRows] = useState(() => extras.map((e) => ({ ...e, price: toDollars(e.price) })));
  const [state, setState] = useState({});
  const [pending, start] = useTransition();
  const edit = (id, patch) => {
    setRows((r) => r.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    setState({});
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setState(await saveExtras(rows.map((r) => ({ ...r, price: toCents(r.price) })))));
      }}
    >
      <ul className="grid gap-x-10 md:grid-cols-2">
        {rows.map((e) => (
          <li key={e.id} className="flex items-center gap-3 border-b-2 border-crust/10 py-2.5">
            <Image src={ingredientSrc(e.id)} alt="" width={INGREDIENTS[e.id].px[0]} height={INGREDIENTS[e.id].px[1]} sizes="56px" className="h-9 w-12 object-contain" />
            <span className="flex-1 font-semibold">{INGREDIENTS[e.id].name}</span>
            <MoneyInput value={e.price} onChange={(price) => edit(e.id, { price })} aria-label={`Price of extra ${INGREDIENTS[e.id].name}`} className="w-24" />
            <Switch checked={e.available} onChange={(available) => edit(e.id, { available })}><span className="sr-only">Sell extra {INGREDIENTS[e.id].name}</span></Switch>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-4"><Btn type="submit" disabled={pending}>Save extras</Btn><FormStatus state={state} /></div>
    </form>
  );
}
