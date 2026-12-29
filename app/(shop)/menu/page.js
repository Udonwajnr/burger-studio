import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { BurgerPhoto } from "@/components/shop/BurgerPhoto";
import { MealPicker } from "@/components/shop/MealPicker";
import { MenuBrowser } from "@/components/shop/MenuBrowser";
import { money } from "@/lib/menu";
import { getShop } from "@/lib/server/shop";

export const metadata = {
  title: "Our menu",
  description: "Every burger, with every layer listed and yours to change. Plus chips, drinks and meal deals.",
};

// Structured data so search engines can read the menu and prices.
const menuData = (items) => ({
  "@context": "https://schema.org",
  "@type": "Menu",
  name: "Burger Studio menu",
  hasMenuItem: items.map((b) => ({
    "@type": "MenuItem",
    name: b.name,
    description: b.summary,
    offers: { "@type": "Offer", price: (b.price / 100).toFixed(2), priceCurrency: "USD" },
  })),
});

export default async function MenuPage() {
  const { burgers, sides, settings } = await getShop();
  return (
    <div className="px-3 pb-24 pt-32 md:px-5 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(menuData([...burgers, ...sides])).replace(/</g, "\\u003c") }} />
      <div className="mb-10 flex flex-col gap-5 px-2 md:mb-14 md:flex-row md:items-end md:justify-between md:px-3">
        <h1 className="display text-[clamp(3.5rem,11vw,11rem)] text-crust">Our menu</h1>
        <p className="max-w-[34ch] pb-2 text-lg font-medium leading-snug">
          Open any burger to see every layer, leave things off or pile more on.
        </p>
      </div>
      <MenuBrowser burgers={burgers} sides={sides}>
      {settings.buildEnabled && (
        <section aria-labelledby="build-title" className="mt-3 grid items-center overflow-hidden rounded-[2rem] bg-crust text-cream md:mt-5 md:grid-cols-2">
          <div className="p-6 md:p-10">
            <h2 id="build-title" className="display text-4xl text-cheese md:text-6xl">Build your own</h2>
            <p className="mb-7 mt-3 max-w-[38ch] text-lg font-medium">Start with a bun and pile on whatever you like, in any order. From {money(settings.buildBase)} plus your layers.</p>
            <Button href="/build" variant="cheese">Start building</Button>
          </div>
          <BurgerPhoto burger={{ layers: ["bottom-bun", "lettuce", "patty", "cheese", "tomato", "red-onion", "top-bun"] }} sizes="(min-width: 768px) 40vw, 80vw" className="m-6 h-64 md:h-80" />
        </section>
      )}
      <MealPicker />
      </MenuBrowser>
      <p className="mt-10 px-2 text-lg md:px-3">
        Want to compare the burgers? See <Link href="/ingredients" className="font-semibold underline underline-offset-4">everything that goes in each burger</Link>.
      </p>
    </div>
  );
}
