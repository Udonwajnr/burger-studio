"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/Sheet";
import { useBag } from "@/components/shop/ShopProvider";
import { countItems } from "@/lib/order";
import { setBagOpen } from "@/lib/store";
import { NAV_LINKS } from "./links";

const pill =
  "pointer-events-auto inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border-2 border-crust bg-cream px-5 text-crust transition-colors";

/** True while scrolling down the page, so the header can get out of the way. */
function useScrollingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setDown(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return down;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const hidden = useScrollingDown();
  const { lines } = useBag();
  const count = countItems(lines);

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-4 pt-4 transition-transform duration-300 ease-out-soft focus-within:translate-y-0 md:px-8 md:pt-6 ${hidden ? "-translate-y-full" : ""}`}
    >
      <Link href="/" className={`${pill} text-sm hover:bg-crust hover:text-cream max-sm:px-4 max-sm:text-xs`}>
        <Logo />
      </Link>

      <nav aria-label="Main" className={`${pill} !px-2 max-lg:hidden`}>
        {NAV_LINKS.map(({ href, label }) => (
          <Link key={href} href={href} className="rounded-full px-2.5 py-2 xl:px-4 text-[0.95rem] font-semibold transition-colors hover:bg-crust hover:text-cream">
            {label}
          </Link>
        ))}
      </nav>

      <div className="flex gap-2">
        <button type="button" onClick={() => setBagOpen(true)} className={`${pill} hover:bg-crust hover:text-cream max-sm:px-3.5`}>
          <ShoppingBag size={18} strokeWidth={2.5} aria-hidden />
          <span className="font-bold tabular-nums">
            {count}
            <span className="sr-only"> items in your bag. Open bag</span>
          </span>
        </button>
        <Link href="/menu" className={`${pill} !border-cream !bg-crust font-display text-sm !text-cream hover:!bg-char max-sm:hidden`}>
          Order now
        </Link>
        <button type="button" onClick={() => setMenuOpen(true)} className={`${pill} px-3.5 lg:hidden`} aria-label="Open navigation">
          <Menu size={18} strokeWidth={2.5} aria-hidden />
        </button>
      </div>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} label="Navigation" className="pointer-events-auto w-full bg-cheese text-crust sm:w-[26rem]">
        <div className="flex h-full flex-col p-6">
          <button type="button" onClick={() => setMenuOpen(false)} className="grid size-12 place-items-center self-end rounded-full border-2 border-crust" aria-label="Close navigation">
            <X size={20} strokeWidth={2.5} aria-hidden />
          </button>
          <nav aria-label="Mobile" className="mt-auto flex flex-col gap-3 pb-6">
            {[...NAV_LINKS, { href: "/menu", label: "Order now" }].map(({ href, label }) => (
              <Link key={label} href={href} onClick={() => setMenuOpen(false)} className="display text-5xl">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </Sheet>
    </header>
  );
}
