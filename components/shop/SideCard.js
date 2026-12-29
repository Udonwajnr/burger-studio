import Link from "next/link";
import { money } from "@/lib/menu";
import { AddButton } from "./AddButton";
import { BurgerPhoto } from "./BurgerPhoto";

export function SideCard({ item }) {
  return (
    <article className="group relative flex flex-col rounded-3xl bg-paper p-4 md:p-6">
      <BurgerPhoto burger={item} alt={item.photo ? item.name : ""} sizes="(min-width: 1024px) 24vw, 46vw" className="h-40 w-full transition-transform duration-500 ease-out-soft group-hover:-rotate-3 group-hover:scale-105 md:h-56" />
      <h3 className="mt-4 font-display text-xl leading-tight text-crust md:text-2xl"><Link href={`/menu/${item.slug}`} className="after:absolute after:inset-0">{item.name}</Link></h3>
      <p className="mt-2 leading-snug">{item.summary}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
        <p className="font-display text-lg text-crust">{money(item.price)}</p>
        <AddButton slug={item.slug} className="relative z-10 !px-5">Add<span className="sr-only"> {item.name} to bag</span></AddButton>
      </div>
    </article>
  );
}
