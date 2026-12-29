"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Drift } from "@/components/ui/Drift";
import { RiseText } from "@/components/ui/RiseText";
import { useBag } from "@/components/shop/ShopProvider";
import { money } from "@/lib/menu";
import { promoText } from "@/lib/order";
import { setBagOpen, setPromo } from "@/lib/store";

const PAIR = [
  { src: "/images/menu/double-smash.webp", alt: "A double cheeseburger with pickles", size: [776, 810] },
  { src: "/images/menu/smokehouse.webp", alt: "A bacon cheeseburger with red onion", size: [848, 698] },
];

const TONES = ["bg-leaf", "bg-paper", "bg-cheese"];

function Card({ tone, title, text, children }) {
  return (
    <div className={`flex flex-col items-start rounded-[2rem] p-6 md:p-9 ${tone}`}>
      <h3 className="display text-3xl md:text-4xl">{title}</h3>
      <p className="mb-6 mt-3 max-w-[38ch] text-lg leading-snug">{text}</p>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

export function Offer({ offers, sides, settings }) {
  const { promo, lines } = useBag();
  const main = offers.find((o) => o.kind === "second");
  const others = offers.filter((o) => o !== main);
  const meal = settings.mealEnabled && settings.mealOff > 0 && ["side", "drink"].every((kind) => sides.some((s) => s.kind === kind && s.available));
  const cards = others.length + (meal ? 1 : 0);
  if (!main && !cards) return null;

  function claim(offer) {
    setPromo(offer);
    if (lines.length) setBagOpen(true);
  }

  return (
    <section aria-label="Offers" className="space-y-3 px-3 md:space-y-5 md:px-5">
      {main && <MainOffer offer={main} on={promo?.code === main.code} claim={() => claim(main)} />}
      {cards > 0 && (
        <div className={`grid gap-3 md:gap-5 ${cards > 1 ? "md:grid-cols-2" : ""} ${cards > 2 ? "xl:grid-cols-3" : ""}`}>
          {meal && (
            <Card tone="bg-crust text-cream [&_h3]:text-cheese" title="Make it a meal" text={`Burger, chips and a drink together. ${money(settings.mealOff)} comes off every meal, no code needed.`}>
              <Button href="/menu#meal" variant="cheese">Build a meal</Button>
            </Card>
          )}
          {others.map((o, i) => (
            <Card key={o.code} tone={`${TONES[i % 3]} [&_h3]:text-crust`} title={promoText(o)} text={`${o.min ? `When you spend ${money(o.min)} or more. ` : ""}Use code ${o.code} at checkout.`}>
              {promo?.code === o.code ? <p role="status" className="flex min-h-12 items-center font-bold">Code added. It comes off at checkout.</p>
                : <Button onClick={() => claim(o)}>Use {o.code}</Button>}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

function MainOffer({ offer, on, claim }) {
  return (
    <div className="relative grid overflow-hidden rounded-[2rem] bg-cheese md:rounded-[3rem] lg:grid-cols-[1.15fr_1fr]">
      <div className="relative z-10 px-6 pb-4 pt-14 md:px-12 md:py-24">
        <RiseText lines={["Your second", "burger is", "half price"]} className="text-[clamp(2.6rem,7.2vw,7.5rem)] text-crust" />
        <p className="mt-6 max-w-[36ch] text-lg font-medium leading-relaxed">
          Put two or more in your bag and use code <strong>{offer.code}</strong> at checkout. We halve the cheapest one.{offer.min > 0 && ` Spend ${money(offer.min)} or more.`}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {on ? (
            <>
              <Button href="/menu">Pick your burgers</Button>
              <p role="status" className="font-bold">Code added. It comes off at checkout.</p>
            </>
          ) : (
            <Button onClick={claim}>Use this offer</Button>
          )}
        </div>
      </div>
      <div className="relative min-h-[22rem] lg:min-h-0">
        {PAIR.map((b, i) => (
          <Drift
            key={b.src}
            y={i ? 60 : -40}
            rotate={i ? 5 : -5}
            className={`absolute ${i ? "-bottom-[4%] right-[-3%] w-[64%] lg:w-[70%]" : "left-[-2%] top-[4%] w-[56%] lg:left-[-10%] lg:w-[66%]"}`}
          >
            <Image src={b.src} alt={b.alt} width={b.size[0]} height={b.size[1]} sizes="(min-width: 1024px) 28vw, 60vw" className="h-auto w-full" />
          </Drift>
        ))}
      </div>
    </div>
  );
}
