"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/app/(admin)/admin/actions";
import { DAYS } from "@/lib/site";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus, Labelled, Panel, inputClass } from "./ui";

const toTime = (minutes) => {
  const m = Math.min(minutes, 1439);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function SettingsForm({ settings, timeZones }) {
  const [form, setForm] = useState(() => ({
    ...settings,
    deliveryFee: toDollars(settings.deliveryFee),
    freeDeliveryFrom: toDollars(settings.freeDeliveryFrom),
    hours: settings.hours.map((h) => ({ open: toTime(h.open), close: toTime(h.close), closed: h.closed })),
  }));
  const [state, setState] = useState({});
  const [pending, start] = useTransition();

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setState({});
  };
  const field = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }), className: inputClass });
  const setDay = (i, patch) => set({ hours: form.hours.map((h, n) => (n === i ? { ...h, ...patch } : h)) });

  function submit(e) {
    e.preventDefault();
    start(async () =>
      setState(await saveSettings({
        ...form,
        deliveryFee: toCents(form.deliveryFee),
        freeDeliveryFrom: toCents(form.freeDeliveryFrom),
        hours: form.hours.map((h) => ({ open: toMinutes(h.open), close: toMinutes(h.close), closed: h.closed })),
      })),
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Taking orders">
          <Switch checked={form.accepting} onChange={(accepting) => set({ accepting })}>{form.accepting ? "Online orders are on" : "Online orders are paused"}</Switch>
          <br />
          <Switch checked={form.onlyWhenOpen} onChange={(onlyWhenOpen) => set({ onlyWhenOpen })}>Only take orders during opening hours</Switch>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Labelled label="Delivery fee"><MoneyInput value={form.deliveryFee} onChange={(deliveryFee) => set({ deliveryFee })} /></Labelled>
            <Labelled label="Free delivery from"><MoneyInput value={form.freeDeliveryFrom} onChange={(freeDeliveryFrom) => set({ freeDeliveryFrom })} /></Labelled>
          </div>
        </Panel>
        <Panel title="Opening hours">
          <ul className="space-y-2">
            {form.hours.map((h, i) => (
              <li key={DAYS[i]} className="flex flex-wrap items-center gap-x-3">
                <span className="w-24 font-semibold">{DAYS[i]}</span>
                <Switch checked={!h.closed} onChange={(open) => setDay(i, { closed: !open })}><span className="sr-only">Open on {DAYS[i]}</span></Switch>
                {h.closed ? <span className="flex min-h-11 items-center">Closed</span> : (
                  <span className="flex items-center gap-2">
                    <input type="time" required value={h.open} onChange={(e) => setDay(i, { open: e.target.value })} aria-label={`${DAYS[i]} opens`} className={`${inputClass} !w-auto`} />
                    to
                    <input type="time" required value={h.close} onChange={(e) => setDay(i, { close: e.target.value })} aria-label={`${DAYS[i]} closes`} className={`${inputClass} !w-auto`} />
                  </span>
                )}
              </li>
            ))}
          </ul>
          <Labelled label="Time zone" className="mt-4">
            <select {...field("timeZone")}>
              {(timeZones.includes(form.timeZone) ? timeZones : [form.timeZone, ...timeZones]).map((z) => <option key={z} value={z}>{z.replaceAll("_", " ")}</option>)}
            </select>
          </Labelled>
        </Panel>
        <Panel title="Contact details" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Phone"><input type="tel" required {...field("phone")} /></Labelled>
            <Labelled label="Email"><input type="email" required {...field("email")} /></Labelled>
            <Labelled label="Street address"><input required {...field("street")} /></Labelled>
            <Labelled label="Town or city"><input required {...field("city")} /></Labelled>
            <Labelled label="Instagram link"><input type="url" {...field("instagram")} /></Labelled>
            <Labelled label="TikTok link"><input type="url" {...field("tiktok")} /></Labelled>
            <Labelled label="Facebook link" hint="Leave a link empty to hide it."><input type="url" {...field("facebook")} /></Labelled>
          </div>
        </Panel>
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 mt-4 flex flex-wrap items-center gap-4 bg-cream px-4 py-3 md:-mx-8 md:px-8">
        <Btn type="submit" disabled={pending}>{pending ? "Saving" : "Save settings"}</Btn>
        <FormStatus state={state} savedText="Saved. The shop is up to date." />
      </div>
    </form>
  );
}
