"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, Settings, Tag, UtensilsCrossed, Users } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed, also: "/admin/sides" },
  { href: "/admin/offers", label: "Offers", icon: Tag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function NavLinks({ waiting }) {
  const path = usePathname();
  return (
    <ul className="grid grid-cols-3 min-[380px]:grid-cols-6 gap-1 lg:flex lg:flex-col">
      {LINKS.map(({ href, label, icon: Icon, also }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href) || (also && path.startsWith(also));
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-lg text-[0.7rem] font-semibold sm:min-h-11 sm:flex-row sm:gap-2 sm:text-base lg:justify-start lg:gap-3 lg:px-3 transition-colors ${active ? "bg-cheese text-char" : "hover:bg-cream/15"}`}
            >
              <Icon size={19} strokeWidth={2.25} aria-hidden />
              {label}
              {href === "/admin/orders" && waiting > 0 && (
                <span className={`rounded-full px-2 text-sm tabular-nums max-sm:absolute max-sm:right-1.5 max-sm:top-0.5 max-sm:px-1.5 max-sm:text-xs lg:ml-auto ${active ? "bg-char text-cream" : "bg-cheese text-char"}`}>
                  {waiting}<span className="sr-only"> new</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
