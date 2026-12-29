"use client";

import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { AddButton } from "@/components/shop/AddButton";
import { Button } from "@/components/ui/Button";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { money } from "@/lib/menu";
import { HeroBurger } from "./HeroBurger";
import { Seal } from "./Seal";
import { HERO_STEPS } from "./heroContent";

const CAPTIONS = HERO_STEPS.filter((s) => s.title);

function buildTimeline(root) {
  const q = gsap.utils.selector(root);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 },
  });

  // 1. The poster clears, and the finished burger lifts apart.
  tl.to(q("[data-intro]"), { autoAlpha: 0, y: -40, duration: 0.4 }, 0.1)
    .to(q("[data-steam]"), { autoAlpha: 0, duration: 0.4 }, 0)
    .to(q("[data-seal]"), { autoAlpha: 0, scale: 0.4, duration: 0.6 }, 0.1)
    .to(q("[data-word='0']"), { x: "-100vw", duration: 1.1, ease: "power2.in" }, 0.1)
    .to(q("[data-word='1']"), { x: "100vw", duration: 1.1, ease: "power2.in" }, 0.1)
    .fromTo(q("[data-opening]"), { clipPath: "circle(120% at 50% 55%)" }, { clipPath: "circle(0% at 50% 55%)", duration: 1.1, ease: "power2.inOut" }, 0.4)
    .to(q("[data-stage]"), { "--open": 1, duration: 1.4, ease: "power2.inOut" }, 0.2)
    .to(q("[data-layer]"), { "--p": 1, duration: 1.4, ease: "power2.inOut" }, 0.2)
    // Out of sight now, so the headline can change colour and the pile can move up under the lid.
    .set(q("h1"), { color: "var(--color-crust)" }, 1.65)
    .set(q("[data-stage]"), { "--d": -1.6 }, 1.65);

  // 2. One ingredient per step: its caption shows while it finds its place.
  const start = 1.7;
  const step = 1.2;
  let at = start - step;
  HERO_STEPS.forEach(({ id, title }) => {
    if (title) {
      at += step;
      const caption = q(`[data-caption='${id}']`);
      tl.fromTo(caption, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, at)
        .to(caption, { autoAlpha: 0, y: -50, duration: 0.3, ease: "power2.in" }, at + 0.95);
    }
    // Each layer rises into the pile hanging under the lid. The lid lands last.
    if (id !== "top-bun") {
      tl.to(q(`[data-layer='${id}']`), { "--p": 0, duration: 1, ease: "power2.inOut" }, at + 0.1);
    }
  });
  const end = at + step;
  tl.to(q("[data-stage]"), { "--s": 0.82, duration: end - start, ease: "power1.inOut" }, start)
    .to(q("[data-stage]"), { "--d": 0, duration: step * 3, ease: "sine.inOut" }, end - step * 3);

  // 3. The lid drops, the page turns yellow and the headline comes back.
  const land = end + 0.1;
  tl.to(q("[data-layer='top-bun']"), { "--p": 0, duration: 0.55, ease: "power3.in" }, land - 0.5)
    .to(q("[data-stage]"), { "--open": 0, duration: 0.6, ease: "back.out(2)" }, land)
    .to(q("[data-sheet]"), { clipPath: "circle(120% at 50% 55%)", duration: 0.9, ease: "power2.out" }, land)
    .to(q("[data-word]"), { x: 0, duration: 0.9, ease: "power3.out" }, land + 0.1)
    .fromTo(q("[data-finale]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4 }, land + 0.6)
    .to({}, { duration: 0.8 });
}

/** `burger` is the one on show, as sold. Without it, the finale simply has no order button. */
export function Hero({ burger }) {
  const root = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => buildTimeline(root.current));
  }, { scope: root });

  return (
    <section ref={root} aria-label="Introduction" className="relative h-[680svh] motion-reduce:h-auto">
      {/* Where the burger has just come apart, for the arrow to glide to. */}
      <span id="apart" className="absolute top-[118svh]" aria-hidden />
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:relative">
        <div data-sheet className="absolute inset-0 bg-cheese [clip-path:circle(0%_at_50%_55%)]" aria-hidden />

        {/* The opening: a hot pan of a background, with a glow behind the burger. */}
        <div data-opening className="absolute inset-0 bg-crust" aria-hidden>
          <div className="hero-glow absolute inset-0" />
        </div>

        <h1 className="absolute inset-x-0 top-[max(5.5rem,10svh)] text-center font-display text-[length:min(30vw,15svh)] leading-[0.82] tracking-[-0.03em] text-cheese wide:top-[max(4.75rem,10.5svh)] wide:text-[length:min(16vw,33svh)] short:text-[length:26svh] short:top-[4.25rem]">
          {["Hot", "mess"].map((word, i) => (
            <span key={word} data-word={i} className="block overflow-hidden uppercase wide:inline-block">
              <span className="hero-word block px-[0.08em] pb-[0.02em] pt-[0.06em]" style={{ animationDelay: `${i * 0.08}s` }}>{word} </span>
            </span>
          ))}
        </h1>

        <HeroBurger />

        <div data-steam className="hero-steam" aria-hidden><i /><i /><i /></div>

        <div data-seal className="absolute right-[4vw] top-[61svh] w-20 sm:right-[12vw] sm:w-28 wide:right-auto wide:left-[66%] wide:top-[52%] wide:w-[min(9rem,24svh)] short:hidden">
          <Seal className="w-full" />
        </div>

        <div data-intro className="absolute inset-x-5 bottom-6 flex flex-col gap-4 text-cream sm:items-center sm:text-center wide:text-left wide:inset-x-8 wide:bottom-10 short:bottom-5 wide:flex-row wide:items-end wide:justify-between">
          <div className="flex items-center justify-between gap-4 sm:flex-col-reverse">
            <p className="max-w-[34ch] text-lg font-medium leading-snug max-sm:[@media(max-height:43rem)]:text-[0.95rem] sm:text-balance wide:max-w-[21ch] xl:max-w-[24ch] xl:text-xl short:max-w-[24ch] short:text-base">
              Seared beef, melted cheddar, smoked bacon and crispy onion rings. <span className="motion-reduce:hidden">Scroll to take it apart.</span>
            </p>
            {/* On wide screens it sits under the burger. SmoothScroll makes the link glide. */}
            <a href="#apart" aria-label="Scroll down to take the burger apart" className="scroll-cue grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cheese text-cheese transition-colors duration-200 hover:bg-cheese hover:text-crust motion-reduce:hidden wide:absolute wide:-bottom-7 wide:left-1/2 wide:size-12 wide:-translate-x-1/2 short:hidden">
              <ArrowDown size={24} strokeWidth={3} aria-hidden />
            </a>
          </div>
          <div className="flex gap-3 max-sm:w-full">
            <Button href="/menu" variant="cheese" className="max-sm:flex-1">Order now</Button>
            <Button href="/#story" variant="outlineLight" className="max-sm:flex-1">Our story</Button>
          </div>
        </div>

        <ol className="motion-reduce:hidden">
          {CAPTIONS.map(({ id, title, text }) => (
            <li
              key={id}
              data-caption={id}
              className="invisible absolute inset-x-5 bottom-[max(2.5rem,5svh)] sm:text-center wide:text-left wide:inset-x-8 wide:bottom-auto wide:top-1/2 wide:flex wide:-translate-y-1/2 wide:items-center wide:justify-between"
            >
              <h2 className="display text-[clamp(2rem,10vw,4.5rem)] text-crust wide:max-w-[7ch] wide:text-[clamp(1.75rem,min(5.4vw,14svh),6.5rem)]">{title}</h2>
              <p className="mt-2 max-w-[34ch] text-lg font-medium leading-snug sm:mx-auto wide:mx-0 wide:mt-0 wide:max-w-[20ch] xl:max-w-[22ch] xl:text-xl short:text-base">{text}</p>
            </li>
          ))}
        </ol>

        {burger && <div
          data-finale
          className="invisible absolute inset-x-5 bottom-6 flex flex-col gap-4 text-char motion-reduce:hidden sm:items-center sm:text-center wide:text-left wide:inset-x-8 wide:bottom-10 short:bottom-5 wide:flex-row wide:items-end wide:justify-between"
        >
          <div>
            <h2 className="font-display text-2xl text-crust wide:text-3xl">{burger.name}</h2>
            <p className="mt-1 max-w-[32ch] font-medium leading-snug wide:max-w-[20ch] xl:max-w-[24ch] wide:text-lg short:max-w-[24ch] short:text-base">{burger.summary}</p>
          </div>
          <AddButton slug={burger.slug}>Add to bag, {money(burger.price)}</AddButton>
        </div>}
      </div>
    </section>
  );
}
