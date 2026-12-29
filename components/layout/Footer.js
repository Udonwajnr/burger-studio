import Link from "next/link";
import { phoneHref } from "@/lib/site";
import { NAV_LINKS } from "./links";

const link = "underline-offset-4 hover:underline";

export function Footer({ settings }) {
  const social = [["Instagram", settings.instagram], ["TikTok", settings.tiktok], ["Facebook", settings.facebook]].filter(([, href]) => href);
  return (
    <footer className="overflow-hidden bg-crust text-cream">
      <div className="grid gap-10 px-5 pt-20 sm:grid-cols-2 md:px-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <p className="display max-w-[14ch] text-3xl text-cheese md:text-4xl">Hungry now? So are we.</p>
        <nav aria-label="Footer">
          <h2 className="mb-3 font-bold">Find your way</h2>
          <ul className="space-y-2">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={link}>{label}</Link>
              </li>
            ))}
            <li>
              <Link href="/order" className={link}>Track your order</Link>
            </li>
            <li>
              <Link href="/ingredients" className={link}>What&apos;s in our burgers</Link>
            </li>
            <li>
              <Link href="/#faq" className={link}>Common questions</Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-bold">Talk to us</h2>
          <address className="space-y-2 not-italic">
            <p><a className={link} href={phoneHref(settings.phone)}>{settings.phone}</a></p>
            <p><a className={link} href={`mailto:${settings.email}`}>{settings.email}</a></p>
            <p>{settings.street}<br />{settings.city}</p>
          </address>
        </div>
        <div>
          <h2 className="mb-3 font-bold">Follow along</h2>
          <ul className="space-y-2">
            {social.map(([label, href]) => (
              <li key={label}><a className={link} href={href}>{label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <p aria-hidden className="mt-16 whitespace-nowrap text-center font-display text-[11.2vw] leading-[0.8] tracking-[-0.03em] text-cheese">
        Burger Studio
      </p>
      <div className="flex flex-wrap justify-between gap-2 bg-char px-5 py-5 text-sm md:px-8">
        <p>© 2026 Burger Studio. <Link href="/privacy" className="underline underline-offset-4">Privacy</Link></p>
      </div>
    </footer>
  );
}
