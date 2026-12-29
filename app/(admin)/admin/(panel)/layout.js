import { Suspense } from "react";
import Link from "next/link";
import { NavLinks } from "@/components/admin/NavLinks";
import { Logo } from "@/components/ui/Logo";
import { requireAdmin } from "@/lib/server/auth";
import { activeOrders } from "@/lib/server/orders";
import { logout } from "../actions";

export default function PanelLayout({ children }) {
  return (
    <div className="min-h-svh bg-cream lg:grid lg:grid-cols-[15rem_1fr]">
      <Suspense fallback={<div className="min-h-28 bg-crust lg:min-h-svh" />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}

async function Sidebar() {
  const admin = await requireAdmin();
  const waiting = activeOrders().filter((o) => o.status === "new").length;
  return (
    <div className="bg-crust p-4 text-cream lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col print:hidden">
      <Link href="/admin" className="inline-block px-2 py-2 text-cheese"><Logo /></Link>
      <nav aria-label="Admin" className="-mx-2 mt-2 lg:mx-0 lg:mt-6">
        <NavLinks waiting={waiting} />
      </nav>
      <div className="flex items-center gap-4 px-2 pt-3 lg:mt-auto lg:block lg:space-y-1">
        <p className="truncate font-semibold max-lg:mr-auto">{admin.name}</p>
        <a href="/" target="_blank" className="inline-flex min-h-11 items-center underline underline-offset-4 lg:mr-4">View shop</a>
        <form action={logout} className="inline">
          <button className="min-h-11 underline underline-offset-4">Sign out</button>
        </form>
      </div>
    </div>
  );
}
