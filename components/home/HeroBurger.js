import Image from "next/image";
import { ingredientSrc, stackLayers } from "@/lib/ingredients";
import { HERO_STEPS } from "./heroContent";

const { layers, height } = stackLayers(["bottom-bun", "patty", "cheese", "bacon", "onion-rings", "house-sauce", "top-bun"]);

/** Every ingredient is its own positioned image. Hero.js animates each one. */
export function HeroBurger() {
  return (
    <div
      data-stage
      className="hero-stage stack !absolute left-1/2"
      style={{ aspectRatio: `100 / ${height}` }}
      role="img"
      aria-label="A burger with cheddar, smoked bacon and onion rings, shown layer by layer"
    >
      {layers.map((layer, i) => {
        const { dx, dy, r } = HERO_STEPS.find((s) => s.id === layer.id);
        return (
          <div
            key={layer.key}
            data-layer={layer.id}
            className="stack-layer hero-layer"
            style={{
              width: `${layer.width}cqw`,
              marginLeft: `${-layer.width / 2}cqw`,
              bottom: `${layer.bottom}cqw`,
              "--dx": dx,
              "--dy": dy,
              "--r": r,
            }}
          >
            <Image
              src={ingredientSrc(layer.id)}
              alt=""
              width={layer.px[0]}
              height={layer.px[1]}
              sizes="(min-width: 768px) 44vw, 86vw"
              loading="eager"
              className="hero-drop h-auto w-full object-contain"
              style={{ animationDelay: `${0.1 + i * 0.09}s` }}
            />
          </div>
        );
      })}
    </div>
  );
}
