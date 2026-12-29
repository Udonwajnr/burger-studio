import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MenuPanel } from "@/components/shop/MenuPanel";
import { ProductBuilder } from "@/components/shop/ProductBuilder";
import { SideDetail } from "@/components/shop/SideDetail";
import { getShop } from "@/lib/server/shop";

/** Burgers, chips and drinks share one set of addresses, so a slug only ever means one thing. */
async function findItem(slug) {
  const { burgers, sides } = await getShop();
  return [...burgers, ...sides].find((x) => x.slug === slug);
}

export async function generateStaticParams() {
  const { burgers, sides } = await getShop();
  return [...burgers, ...sides].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const item = await findItem((await params).slug);
  return item ? { title: item.name, description: item.summary } : {};
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductFallback />}>
      <Product params={params} />
    </Suspense>
  );
}

/** Same split as the real page, so nothing jumps when the burger arrives. */
function ProductFallback() {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[1.15fr_1fr]">
      <div className="h-[72svh] bg-cheese lg:h-svh" />
      <p className="sr-only" role="status">Loading</p>
    </div>
  );
}

async function Product({ params }) {
  const { slug } = await params;
  const { burgers, sides } = await getShop();

  const side = sides.find((s) => s.slug === slug);
  if (side) return <SideDetail key={slug} item={side} others={sides.filter((s) => s.kind === side.kind && s !== side)} />;

  const burger = burgers.find((b) => b.slug === slug);
  if (!burger) notFound();

  const at = burgers.indexOf(burger);
  const others = [...burgers.slice(at + 1), ...burgers.slice(0, at)].filter((b) => b.available).slice(0, 2);

  return (
    <>
      <ProductBuilder key={slug} burger={burger} />
      {others.length > 0 && <section aria-label="More burgers" className="px-3 pb-24 pt-20 md:px-5 md:pt-28">
        <h2 className="display mb-8 px-2 text-4xl text-crust md:text-6xl">Room for another?</h2>
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          {others.map((b, i) => <MenuPanel key={b.slug} burger={b} tone={i ? "paper" : "crust"} />)}
        </div>
      </section>}
    </>
  );
}
