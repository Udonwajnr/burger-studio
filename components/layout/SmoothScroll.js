"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { MOTION_OK, ScrollTrigger, gsap } from "@/lib/gsap";

export function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({ lerp: 0.12, stopInertiaOnNavigate: true });
      const tick = (time) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Glide to in-page links. Links to other pages fall through to Next.
      const onClick = (e) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const link = e.target.closest?.("a[href*='#']");
        if (!link || link.pathname !== window.location.pathname) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        e.preventDefault();
        window.history.pushState(null, "", link.hash);
        // Wait a frame so a closing menu can release the scroll lock.
        requestAnimationFrame(() => lenis.scrollTo(target));
      };
      document.addEventListener("click", onClick, true);

      return () => {
        document.removeEventListener("click", onClick, true);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
    return () => mm.revert();
  }, []);

  return null;
}
