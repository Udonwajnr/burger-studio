import Link from "next/link";
import { INGREDIENTS } from "@/lib/ingredients";
import { money } from "@/lib/menu";
import { AddButton } from "./AddButton";
import { BurgerPhoto } from "./BurgerPhoto";

const TONES = {
  cheese: { panel: "bg-cheese text-char", title: "text-crust", button: "solid" },
  crust: { panel: "bg-crust text-cream", title: "text-cheese", button: "cheese" },
  paper: { panel: "bg-paper text-char", title: "text-crust", button: "solid" },
  leaf: { panel: "bg-leaf text-char", title: "text-crust", button: "solid" },
};

const listOf = (layers) =>
  [...new Set(layers.map((id) => INGREDIENTS[id].name))].filter((n) => !/bun/i.test(n)).join(", ").toLowerCase();

export function MenuPanel({ burger, tone = "paper", wide = false, className = "" }) {
  const t = TONES[tone];
  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-[2rem] ${t.panel} ${wide ? "lg:flex-row-reverse lg:items-center" : ""} ${className}`}>
      <div className={`relative ${wide ? "aspect-[5/4] lg:aspect-auto lg:h-[34rem] lg:flex-1" : "aspect-[5/4]"}`}>
        <BurgerPhoto
          burger={burger}
          loading={wide ? "eager" : "lazy"}
          sizes={wide ? "(min-width: 1024px) 55vw, 95vw" : "(min-width: 768px) 48vw, 95vw"}
          className="!absolute inset-8 transition-transform duration-500 ease-out-soft group-hover:-rotate-3 group-hover:scale-105 md:inset-10"
        />
      </div>
      {burger.label && (
        <p className="absolute left-5 top-5 rounded-full bg-crust px-4 py-2 font-bold text-cream">{burger.label}</p>
      )}
      <div className={`flex flex-1 flex-col p-6 pt-0 md:p-10 md:pt-0 ${wide ? "lg:max-w-[40%] lg:!py-10" : ""}`}>
        <h2 className={`display ${t.title} ${wide ? "text-5xl md:text-7xl" : "text-4xl md:text-[clamp(1.75rem,3.9vw,3rem)]"}`}>
          <Link href={`/menu/${burger.slug}`} className="after:absolute after:inset-0">{burger.name}</Link>
        </h2>
        <p className="mt-4 max-w-[42ch] text-lg leading-relaxed first-letter:uppercase">{listOf(burger.layers)}.</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-7">
          <p className={`font-display text-2xl ${t.title}`}>{money(burger.price)}</p>
          <AddButton slug={burger.slug} variant={t.button} className="relative z-10">
            Add to bag<span className="sr-only">: {burger.name}</span>
          </AddButton>
        </div>
      </div>
    </article>
  );
}
