import Link from "next/link";
import { Plus } from "lucide-react";
import { RiseText } from "@/components/ui/RiseText";
import { money } from "@/lib/menu";
import { phoneHref } from "@/lib/site";

const link = "font-semibold underline underline-offset-4";

const questions = ({ phone, deliveryFee, freeDeliveryFrom }, hasGarden) => [
  {
    q: "I have an allergy. What should I do?",
    a: <>Call us on <a href={phoneHref(phone)} className={link}>{phone}</a> before you order, so you can talk to the kitchen. The <Link href="/ingredients" className={link}>ingredient chart</Link> shows what goes in each burger, but everything is made in the same kitchen, so we can&apos;t promise any burger is free from traces.</>,
  },
  { q: "Can I change what's in my burger?", a: <>Yes. Open any burger on <Link href="/menu" className={link}>the menu</Link>, untick what you don&apos;t want and add extras. The picture and the price update as you go.</> },
  { q: "How much is delivery?", a: <>{money(deliveryFee)}, or free when you spend {money(freeDeliveryFrom)} or more. Pickup is always free.</> },
  { q: "How do I pay?", a: <>By card or cash when you get your food. We never ask for card details on this site.</> },
  hasGarden && { q: "Is there anything without meat?", a: <><Link href="/menu/garden" className={link}>The Garden</Link> has a chickpea and carrot patty. It does come with dill yogurt, so leave that off if you don&apos;t eat dairy, and ask us about the bun.</> },
  { q: "Can I change or cancel an order?", a: <>Call us as soon as you can. If it isn&apos;t on the grill yet, we&apos;ll sort it out.</> },
].filter(Boolean);

export function Faq({ settings, burgers }) {
  const hasGarden = burgers.some((b) => b.slug === "garden" && b.available);
  return (
    <section id="faq" aria-label="Common questions" className="grid gap-10 px-5 pb-28 md:px-8 md:pb-40 lg:grid-cols-12">
      <RiseText lines={["Good", "questions"]} className="text-[clamp(2.75rem,5.6vw,6rem)] text-crust lg:col-span-5" />
      <div className="divide-y-2 divide-crust/20 border-y-2 border-crust/20 lg:col-span-7">
        {questions(settings, hasGarden).map(({ q, a }) => (
          <details key={q} name="faq" className="group">
            <summary className="flex list-none items-center justify-between gap-6 py-5 font-display text-xl leading-tight text-crust [&::-webkit-details-marker]:hidden">
              {q}
              <Plus size={24} strokeWidth={3.5} className="shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </summary>
            <p className="max-w-[60ch] pb-6 text-lg leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
