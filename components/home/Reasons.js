"use client";

import { useRef } from "react";
import Image from "next/image";
import { Drift } from "@/components/ui/Drift";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";

const STATEMENT = "Good beef. Hot grill. Cold crunch. Nothing to hide between the buns.";

const REASONS = [
  { title: "Fresh ingredients", text: "Lettuce, tomato and onion are cut through the day, not the night before." },
  { title: "Premium beef", text: "Just beef and salt. No fillers, and nothing you'd need to look up." },
  { title: "Handmade burgers", text: "Every patty is shaped by hand, which is why no two look quite the same." },
  { title: "Quality you can check", text: "Every layer is listed on the menu. Leave off whatever you don't want." },
];

const FALLING = [
  { id: "tomato", className: "right-[2%] top-[4%] w-[34vw] md:right-[6%] md:w-[19vw]", y: 130, rotate: 18 },
  { id: "cheese", className: "-left-[12%] top-[62%] md:top-[36%] w-[38vw] md:-left-[2%] md:w-[20vw]", y: 210, rotate: -22 },
  { id: "lettuce", className: "-right-[12%] top-[40%] md:top-[52%] w-[38vw] md:right-[1%] md:w-[18vw]", y: 90, rotate: 14 },
];

export function Reasons() {
  const root = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(root.current.querySelectorAll("[data-word]"), {
        opacity: 0.14,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 65%", scrub: true },
      });
    });
  }, { scope: root });

  return (
    <section aria-label="Why choose us" className="relative overflow-hidden px-5 py-28 md:px-8 md:py-44">
      <div className="relative">
        <h2 ref={root} className="display mx-auto max-w-[15ch] text-center text-[clamp(3rem,9.6vw,10rem)] uppercase text-crust">
          {STATEMENT.split(" ").map((word, i) => (
            <span key={i} data-word>{word} </span>
          ))}
        </h2>
        {FALLING.map(({ id, className, y, rotate }) => (
          <Drift key={id} y={y} rotate={rotate} className={`pointer-events-none absolute ${className}`}>
            <Image src={ingredientSrc(id)} alt="" width={INGREDIENTS[id].px[0]} height={INGREDIENTS[id].px[1]} sizes="(min-width: 768px) 20vw, 38vw" className="h-auto w-full" />
          </Drift>
        ))}
      </div>
      <ul className="relative mt-24 grid gap-x-10 gap-y-10 sm:grid-cols-2 md:mt-36 lg:grid-cols-4">
        {REASONS.map(({ title, text }) => (
          <li key={title}>
            <h3 className="font-display text-2xl leading-tight text-crust">{title}</h3>
            <p className="mt-3 max-w-[34ch] text-lg leading-relaxed">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
