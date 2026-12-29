"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { deleteBurger, saveBurger } from "@/app/(admin)/admin/actions";
import { BurgerStack } from "@/components/shop/BurgerStack";
import { BOTTOM_BUNS, INGREDIENTS, TOP_BUNS, ingredientSrc } from "@/lib/ingredients";
import { Switch } from "./MenuControls";
import { MoneyInput, toCents, toDollars } from "./MoneyInput";
import { Btn, FormStatus, Labelled, Panel, inputClass } from "./ui";

const FILLINGS = Object.keys(INGREDIENTS).filter((id) => !TOP_BUNS.includes(id) && !BOTTOM_BUNS.includes(id));
const BLANK = { name: "", label: "", price: 1200, summary: "", description: "", photo: null, available: true, layers: ["bottom-bun", "patty", "top-bun"] };

function Thumb({ id }) {
  const [w, h] = INGREDIENTS[id].px;
  return <Image src={ingredientSrc(id)} alt="" width={w} height={h} sizes="56px" className="h-8 w-12 object-contain" />;
}

/** Layers are stored bottom to top but listed top to bottom, the way you'd look at a burger. */
function LayerList({ layers, onChange }) {
  const swap = (a, b) => {
    const next = [...layers];
    [next[a], next[b]] = [next[b], next[a]];
    onChange(next);
  };
  const bun = (index, options) => (
    <select
      aria-label={index ? "Top bun" : "Bottom bun"}
      value={layers.at(index ? -1 : 0)}
      onChange={(e) => onChange(index ? [...layers.slice(0, -1), e.target.value] : [e.target.value, ...layers.slice(1)])}
      className={inputClass}
    >
      {options.map((id) => <option key={id} value={id}>{index ? INGREDIENTS[id].name : id.endsWith("plain") ? "Plain bottom bun" : "Toasted bottom bun"}</option>)}
    </select>
  );
  const last = layers.length - 1;
  return (
    <div>
      {bun(1, TOP_BUNS)}
      <ol className="my-2 space-y-1">
        {layers.slice(1, -1).map((_, n) => {
          const i = last - 1 - n;
          const { name } = INGREDIENTS[layers[i]];
          return (
            <li key={`${i}-${layers[i]}`} className="flex items-center gap-2 rounded-lg bg-cream/60 pl-3">
              <Thumb id={layers[i]} />
              <span className="flex-1 font-semibold">{name}</span>
              <Btn variant="plain" className="!px-2" disabled={i === last - 1} onClick={() => swap(i, i + 1)} aria-label={`Move ${name} up`}><ArrowUp size={18} aria-hidden /></Btn>
              <Btn variant="plain" className="!px-2" disabled={i === 1} onClick={() => swap(i, i - 1)} aria-label={`Move ${name} down`}><ArrowDown size={18} aria-hidden /></Btn>
              <Btn variant="plain" className="!px-2" onClick={() => onChange(layers.filter((__, x) => x !== i))} aria-label={`Remove ${name}`}><X size={18} aria-hidden /></Btn>
            </li>
          );
        })}
      </ol>
      {bun(0, BOTTOM_BUNS)}
      <p className="mb-2 mt-5 font-semibold">Add a layer on top</p>
      <div className="flex flex-wrap gap-2">
        {FILLINGS.map((id) => (
          <Btn key={id} variant="outline" disabled={layers.length >= 16} onClick={() => onChange([...layers.slice(0, -1), id, layers.at(-1)])} className="!px-2.5">
            <Thumb id={id} />{INGREDIENTS[id].name}
          </Btn>
        ))}
      </div>
    </div>
  );
}

export function BurgerForm({ burger }) {
  const router = useRouter();
  const [form, setForm] = useState(() => {
    const start = burger ?? BLANK;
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
    const { name, label, summary, description, layers, available } = form;
    const data = new FormData();
    data.set("burger", JSON.stringify({ name, label, summary, description, layers, available, price: toCents(form.price), keepPhoto: !!form.photo && !file }));
    if (file) data.set("photo", file);
    start(async () => {
      try {
        const result = await saveBurger(burger?.slug ?? null, data);
        if (result.saved && !burger) return router.push("/admin/menu");
        setState(result);
      } catch {
        setState({ error: "That didn't save. If you added a photo, make sure it's under 8 MB, then try again." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-4 xl:grid-cols-[1fr_24rem]">
      <div className="space-y-4">
        <Panel title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Name"><input required maxLength={60} {...field("name")} /></Labelled>
            <Labelled label="Price"><MoneyInput required value={form.price} onChange={(price) => set({ price })} /></Labelled>
            <Labelled label="Summary" hint="One line, shown on the home page." className="sm:col-span-2"><input required maxLength={160} {...field("summary")} /></Labelled>
            <Labelled label="Description" hint="Shown on the burger's own page. Leave it empty to use the summary." className="sm:col-span-2"><textarea rows={4} maxLength={600} {...field("description")} /></Labelled>
            <Labelled label="Label (optional)" hint="A short tag, such as “No meat” or “New”."><input maxLength={24} {...field("label")} /></Labelled>
          </div>
        </Panel>
        <Panel title="Layers"><LayerList layers={form.layers} onChange={(layers) => set({ layers })} /></Panel>
        <Panel title="Photo">
          <div className="flex flex-wrap items-center gap-5">
            {/* A local preview, so next/image has nothing to optimise. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo && <img src={photo} alt="Current photo" className="size-28 rounded-lg bg-cream object-contain p-1" />}
            <div className="min-w-60 flex-1">
              <Labelled label={photo ? "Use a different photo" : "Add a photo"} hint="A PNG or WebP with a see-through background looks best. Up to 8 MB. Without a photo, the shop shows the layers above.">
                <input key={file ? "chosen" : "empty"} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { if (e.target.files[0]) setFile(e.target.files[0]); setState({}); }} className={inputClass} />
              </Labelled>
            </div>
            {photo && <Btn variant="outline" onClick={() => { setFile(null); set({ photo: null }); }}>Remove photo</Btn>}
          </div>
        </Panel>
      </div>
      <div className="space-y-4 xl:sticky xl:top-8">
        <div className="flex h-96 items-center justify-center overflow-hidden rounded-xl bg-cheese [container-type:inline-size]">
          <BurgerStack ids={form.layers} maxHeight="20rem" maxWidth="66cqw" label={`Preview with ${form.layers.length} layers`} />
        </div>
        <Panel>
          <Switch checked={form.available} onChange={(available) => set({ available })}>{form.available ? "On sale" : "Sold out"}</Switch>
          <Btn type="submit" disabled={pending} className="mt-4 w-full">{pending ? "Saving" : burger ? "Save changes" : "Add to menu"}</Btn>
          <div className="mt-2"><FormStatus state={state} savedText="Saved. The shop is up to date." /></div>
          {burger && (
            <Btn variant="plain" disabled={pending} className="mt-2 w-full" onClick={() => window.confirm(`Delete ${burger.name}? Past orders keep their record of it.`) && start(() => deleteBurger(burger.slug))}>
              Delete this burger
            </Btn>
          )}
        </Panel>
      </div>
    </form>
  );
}
