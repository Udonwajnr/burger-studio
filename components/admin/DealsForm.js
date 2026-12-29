"use client";

import { useState, useTransition } from "react";
import { saveDeals } from "@/app/(admin)/admin/actions";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus, Labelled, Panel } from "./ui";

export function DealsForm({ settings }) {
  const [form, setForm] = useState(() => ({
    mealEnabled: settings.mealEnabled, mealOff: toDollars(settings.mealOff),
    buildEnabled: settings.buildEnabled, buildBase: toDollars(settings.buildBase),
  }));
  const [state, setState] = useState({});
  const [pending, start] = useTransition();
  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setState({});
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setState(await saveDeals({ ...form, mealOff: toCents(form.mealOff), buildBase: toCents(form.buildBase) })));
      }}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Meal deal">
          <p className="-mt-2 mb-2">Comes off by itself for every burger, side and drink bought together.</p>
          <Switch checked={form.mealEnabled} onChange={(mealEnabled) => set({ mealEnabled })}>{form.mealEnabled ? "Meal deal is on" : "Meal deal is off"}</Switch>
          <Labelled label="Saving on each meal" className="mt-3 max-w-48"><MoneyInput value={form.mealOff} onChange={(mealOff) => set({ mealOff })} /></Labelled>
        </Panel>
        <Panel title="Build your own">
          <p className="-mt-2 mb-2">Customers stack a burger from scratch. Layer prices are under Extras on the Menu page.</p>
          <Switch checked={form.buildEnabled} onChange={(buildEnabled) => set({ buildEnabled })}>{form.buildEnabled ? "Build your own is on" : "Build your own is off"}</Switch>
          <Labelled label="Starting price, with the bun" className="mt-3 max-w-60"><MoneyInput value={form.buildBase} onChange={(buildBase) => set({ buildBase })} /></Labelled>
        </Panel>
      </div>
      <div className="mt-4 flex items-center gap-4"><Btn type="submit" disabled={pending}>Save deals</Btn><FormStatus state={state} savedText="Saved. The shop is up to date." /></div>
    </form>
  );
}
