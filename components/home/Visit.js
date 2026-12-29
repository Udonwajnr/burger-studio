import { Button } from "@/components/ui/Button";
import { RiseText } from "@/components/ui/RiseText";
import { phoneHref } from "@/lib/site";
import { OpeningHours } from "./OpeningHours";

export function Visit({ settings }) {
  const address = [settings.street, settings.city];
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.join(", "))}`;
  return (
    <section id="visit" aria-label="Visit us" className="px-3 pb-3 md:px-5 md:pb-5">
      <div className="grid gap-12 rounded-[2rem] bg-cheese px-6 py-14 md:rounded-[3rem] md:px-12 md:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col">
          <RiseText lines={["Come and", "get messy"]} className="text-[clamp(2.75rem,7.5vw,8rem)] text-crust" />
          <address className="mt-8 text-xl font-medium not-italic leading-relaxed lg:mt-auto lg:pt-12">
            {address.map((line) => <span key={line} className="block">{line}</span>)}
            <a href={phoneHref(settings.phone)} className="mt-3 block underline-offset-4 hover:underline">{settings.phone}</a>
            <a href={`mailto:${settings.email}`} className="block underline-offset-4 hover:underline">{settings.email}</a>
          </address>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={mapHref} className="inline-flex min-h-12 items-center rounded-full border-2 border-crust px-6 py-3 font-display text-sm leading-none text-crust transition-colors hover:bg-crust hover:text-cream">
              Get directions
            </a>
            <Button href="/menu">Order now</Button>
          </div>
        </div>
        <OpeningHours hours={settings.hours} timeZone={settings.timeZone} />
      </div>
    </section>
  );
}
