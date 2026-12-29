import Image from "next/image";
import { CupSoda, Utensils } from "lucide-react";
import { ingredientSrc, stackLayers } from "@/lib/ingredients";

/**
 * The photo of a burger, drink or side. Without one, a burger is stacked from its ingredients
 * and anything else gets an icon.
 * Fills its box, so `className` must give it a size.
 */
export function BurgerPhoto({ burger, alt = "", sizes, loading = "lazy", className = "" }) {
  if (burger.photo) {
    return (
      <div className={`relative ${className}`}>
        <Image src={burger.photo} alt={alt} fill sizes={sizes} loading={loading} className="object-contain" />
      </div>
    );
  }
  if (!burger.layers?.length) {
    const Icon = burger.kind === "drink" ? CupSoda : Utensils;
    return <div className={`grid place-items-center text-crust ${className}`}><Icon strokeWidth={1.5} className="size-3/5 max-h-28 max-w-28" aria-hidden /></div>;
  }
  const { layers, height } = stackLayers(burger.layers);
  return (
    <div role={alt ? "img" : undefined} aria-label={alt || undefined} className={`flex items-center justify-center [container-type:size] ${className}`}>
      <div className="stack" style={{ width: `min(82cqw, calc(94cqh / ${height / 100}))` }}>
        <div style={{ height: `${height}cqw` }} />
        {layers.map((l) => (
          <Image
            key={l.key}
            src={ingredientSrc(l.id)}
            alt=""
            width={l.px[0]}
            height={l.px[1]}
            sizes={sizes}
            loading={loading}
            className="stack-layer h-auto max-w-none"
            style={{ width: `${l.width}cqw`, marginLeft: `${-l.width / 2}cqw`, bottom: `${l.bottom}cqw` }}
          />
        ))}
      </div>
    </div>
  );
}
