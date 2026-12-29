"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

/** Scroll-linked drift, for parallax and scale on a single element. */
export function Drift({ y = 0, rotate = 0, scale = [1, 1], className = "", children }) {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo(
        ref.current.firstElementChild,
        { y: -y, rotate: -rotate, scale: scale[0] },
        {
          y,
          rotate,
          scale: scale[1],
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}
