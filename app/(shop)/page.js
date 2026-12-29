import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { HERO_SLUG } from "@/components/home/heroContent";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Offer } from "@/components/home/Offer";
import { Reasons } from "@/components/home/Reasons";
import { Ribbon } from "@/components/home/Ribbon";
import { Signature } from "@/components/home/Signature";
import { Story } from "@/components/home/Story";
import { Visit } from "@/components/home/Visit";
import { getShop } from "@/lib/server/shop";

export const metadata = { title: { absolute: "Burger Studio: burgers stacked by hand" } };

export default async function HomePage() {
  const { burgers, sides, offers, settings } = await getShop();
  return (
    <>
      <Hero burger={burgers.find((b) => b.slug === HERO_SLUG)} />
      <Signature />
      <Ribbon />
      <Reasons />
      <Offer offers={offers} settings={settings} sides={sides} />
      <Story />
      <HowItWorks settings={settings} />
      <div className="h-28 md:h-40" />
      <Faq settings={settings} burgers={burgers} />
      <Visit settings={settings} />
    </>
  );
}
