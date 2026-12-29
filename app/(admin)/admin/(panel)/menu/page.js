import Link from "next/link";
import { AvailableSwitch, MoveButtons } from "@/components/admin/MenuControls";
import { ExtrasForm } from "@/components/admin/ExtrasForm";
import { Btn, PageHead, Panel } from "@/components/admin/ui";
import { BurgerPhoto } from "@/components/shop/BurgerPhoto";
import { money } from "@/lib/menu";
import { requireAdmin } from "@/lib/server/auth";
import { readBurgers, readExtras, readSides } from "@/lib/server/shop";

export const metadata = { title: "Menu" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function AdminMenuPage() {
  await requireAdmin();
  const burgers = readBurgers();
  const sides = readSides();
  return (
    <>
      <PageHead title="Menu"><Btn href="/admin/menu/new">Add a burger</Btn></PageHead>
      <Panel title="Burgers">
        <p className="-mt-2 mb-3">Shown in this order in the shop. The first one is featured at the top.</p>
        <ul className="divide-y-2 divide-crust/10">
          {burgers.map((b, i) => (
            <li key={b.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <BurgerPhoto burger={b} sizes="72px" className={`size-16 shrink-0 ${b.available ? "" : "opacity-40"}`} />
              <div className="min-w-40 flex-1">
                <Link href={`/admin/menu/${b.slug}`} className="text-lg font-bold text-crust underline-offset-4 hover:underline">{b.name}</Link>
                <p className="tabular-nums">{money(b.price)}</p>
              </div>
              <AvailableSwitch slug={b.slug} name={b.name} available={b.available} />
              <MoveButtons slug={b.slug} name={b.name} first={i === 0} last={i === burgers.length - 1} />
              <Btn href={`/admin/menu/${b.slug}`} variant="outline">Edit<span className="sr-only"> {b.name}</span></Btn>
            </li>
          ))}
        </ul>
        {!burgers.length && <p className="py-4">The menu is empty. Add a burger to start selling.</p>}
      </Panel>
      <Panel title="Chips and drinks" className="mt-4" action={<Btn href="/admin/sides/new" variant="outline">Add an item</Btn>}>
        <ul className="divide-y-2 divide-crust/10">
          {sides.map((s) => (
            <li key={s.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <BurgerPhoto burger={s} sizes="72px" className={`size-16 shrink-0 ${s.available ? "" : "opacity-40"}`} />
              <div className="min-w-40 flex-1">
                <Link href={`/admin/sides/${s.slug}`} className="text-lg font-bold text-crust underline-offset-4 hover:underline">{s.name}</Link>
                <p className="tabular-nums">{money(s.price)}{!s.photo && ", no photo yet"}</p>
              </div>
              <AvailableSwitch slug={s.slug} name={s.name} available={s.available} />
              <Btn href={`/admin/sides/${s.slug}`} variant="outline">Edit<span className="sr-only"> {s.name}</span></Btn>
            </li>
          ))}
        </ul>
        {!sides.length && <p className="py-4">Nothing here yet. Meal deals need at least one side and one drink.</p>}
      </Panel>
      <Panel title="Extras" className="mt-4">
        <p className="-mt-2 mb-3">Also the price of each layer in Build your own.</p>
        <ExtrasForm extras={readExtras()} />
      </Panel>
    </>
  );
}
