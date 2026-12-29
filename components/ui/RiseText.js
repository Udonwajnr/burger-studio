"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

/** Section heading whose lines rise into place once, when first seen. */
export function RiseText({ as: Tag = "h2", lines, className = "" }) {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current.querySelectorAll("[data-line]"), {
        yPercent: 110,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.09,
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
      });
    });
  }, { scope: ref });

  return (
    <Tag ref={ref} className={`display ${className}`}>
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden pb-[0.06em]">
          <span data-line className="block">
            {line}{" "}
          </span>
        </span>
      ))}
    </Tag>
  );
}
