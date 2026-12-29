"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteSide, saveSide } from "@/app/(admin)/admin/actions";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus, Labelled, Panel, inputClass } from "./ui";

const BLANK = { name: "", kind: "drink", price: 300, summary: "", description: "", photo: null, available: true };

export function SideForm({ side }) {
  const router = useRouter();
  const [form, setForm] = useState(() => {
    const start = side ?? BLANK;
    return { ...start, price: toDollars(start.price) };
  });
  const [file, setFile] = useState(null);
  const [state, setState] = useState({});
  const [pending, start] = useTransition();

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const photo = preview ?? form.photo;

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setState({});
  };
  const field = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }), className: inputClass });

  function submit(e) {
    e.preventDefault();
    const { name, kind, summary, description, available } = form;
    const data = new FormData();
    data.set("side", JSON.stringify({ name, kind, summary, description, available, price: toCents(form.price), keepPhoto: !!form.photo && !file }));
    if (file) data.set("photo", file);
    start(async () => {
      try {
        const result = await saveSide(side?.slug ?? null, data);
        if (result.saved && !side) return router.push("/admin/menu");
        setState(result);
      } catch {
        setState({ error: "That didn't save. If you added a photo, make sure it's under 8 MB, then try again." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="max-w-3xl">
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Labelled label="Name"><input required maxLength={60} {...field("name")} /></Labelled>
          <Labelled label="Price"><MoneyInput required value={form.price} onChange={(price) => set({ price })} /></Labelled>
          <Labelled label="Type" hint="A meal deal is a burger, a side and a drink.">
            <select {...field("kind")}><option value="drink">Drink</option><option value="side">Side</option></select>
          </Labelled>
          <Labelled label="Summary" hint="One short line."><input maxLength={120} {...field("summary")} /></Labelled>
          <Labelled label="Description" hint="Shown on its own page. Leave it empty to use the summary." className="sm:col-span-2"><textarea rows={4} maxLength={600} {...field("description")} /></Labelled>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {/* A local preview, so next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo} alt="Current photo" className="size-28 rounded-lg bg-cream object-contain p-1" />}
          <div className="min-w-60 flex-1">
            <Labelled label={photo ? "Use a different photo" : "Add a photo"} hint="A PNG or WebP with a see-through background looks best. Up to 8 MB.">
              <input key={file ? "chosen" : "empty"} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { if (e.target.files[0]) setFile(e.target.files[0]); setState({}); }} className={inputClass} />
            </Labelled>
          </div>
          {photo && <Btn variant="outline" onClick={() => { setFile(null); set({ photo: null }); }}>Remove photo</Btn>}
        </div>
        <div className="mt-5"><Switch checked={form.available} onChange={(available) => set({ available })}>{form.available ? "On sale" : "Sold out"}</Switch></div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn type="submit" disabled={pending}>{pending ? "Saving" : side ? "Save changes" : "Add to menu"}</Btn>
          {side && (
            <Btn variant="plain" disabled={pending} onClick={() => window.confirm(`Delete ${side.name}? Past orders keep their record of it.`) && start(() => deleteSide(side.slug))}>
              Delete this item
            </Btn>
          )}
          <FormStatus state={state} savedText="Saved. The shop is up to date." />
        </div>
      </Panel>
    </form>
  );
}
