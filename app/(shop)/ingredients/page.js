import Link from "next/link";
import Image from "next/image";
import { INGREDIENTS, ingredientSrc } from "@/lib/ingredients";
import { getShop } from "@/lib/server/shop";
import { phoneHref } from "@/lib/site";

export const metadata = {
  title: "What's in our burgers",
  description: "Every ingredient in every burger, side by side.",
};

const ORDER = [
  "top-bun", "top-bun-plain", "patty", "chicken", "garden-patty", "cheese", "swiss", "bacon", "mushrooms", "onion-rings", "lettuce",
  "tomato", "red-onion", "pickles", "cucumber-dill", "house-sauce",
];

export default async function IngredientsPage() {
  const { burgers, settings } = await getShop();
  return (
    <div className="px-5 pb-28 pt-32 md:px-8 md:pt-40">
      <h1 className="display text-[clamp(3rem,8.5vw,9rem)] text-crust">What&apos;s in it</h1>
      <p className="mt-6 max-w-[58ch] text-lg leading-relaxed">
        Every layer in every burger. The number is how many go in. This is not an allergen list: if you have an allergy, call us on{" "}
        <a href={phoneHref(settings.phone)} className="whitespace-nowrap font-semibold underline underline-offset-4">{settings.phone}</a> before you order.
      </p>
      <div className="relative mt-12 overflow-x-auto" role="region" aria-label="Ingredient chart" tabIndex={0}>
        <table className="w-full min-w-[72rem] border-collapse text-lg">
          <thead>
            <tr className="border-b-4 border-crust text-crust">
              <th scope="col" className="sticky left-0 bg-cream py-4 pr-4 text-left font-display text-base">Ingredient</th>
              {burgers.map((b) => (
                <th key={b.slug} scope="col" className="px-3 py-4 font-display text-base">
                  <Link href={`/menu/${b.slug}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{b.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORDER.map((id) => (
              <tr key={id} className="border-b-2 border-crust/15">
                <th scope="row" className="sticky left-0 bg-cream py-2 pr-4 text-left font-semibold">
                  <span className="flex items-center gap-3">
                    <Image src={ingredientSrc(id)} alt="" width={INGREDIENTS[id].px[0]} height={INGREDIENTS[id].px[1]} sizes="64px" className="h-10 w-14 object-contain max-sm:hidden" />
                    {INGREDIENTS[id].name}
                  </span>
                </th>
                {burgers.map((b) => {
                  const n = b.layers.filter((x) => x === id).length;
                  return (
                    <td key={b.slug} className="px-3 py-2 text-center">
                      {n ? (
                        <span className="inline-grid size-9 place-items-center rounded-full bg-cheese font-bold text-crust">{n}</span>
                      ) : (
                        <span className="sr-only">None</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
