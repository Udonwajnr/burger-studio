"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { INGREDIENTS, ingredientSrc, stackLayers } from "@/lib/ingredients";

const APART = 17;

/**
 * A burger built from its real ingredient photos. Layers drop in when added,
 * slide out when removed, and spread when `apart` is set.
 * `maxHeight` is any CSS length the stack should fit inside.
 */
export function BurgerStack({ ids, apart = false, maxHeight = "60svh", maxWidth = "72cqw", label }) {
  const still = useReducedMotion();
  const { layers, height } = stackLayers(ids, apart ? APART : 0);

  return (
    <div
      role="img"
      aria-label={label}
      className="stack transition-[width] duration-500 ease-out-soft"
      style={{ width: `min(${maxWidth}, calc(${maxHeight} / ${height / 100}))` }}
    >
      {/* Sizes the box; layers are measured from its bottom edge. */}
      <div className="transition-[height] duration-500 ease-out-soft" style={{ height: `${height}cqw` }} />
      <AnimatePresence initial={false}>
        {layers.map((layer, i) => (
          <motion.div
            key={layer.key}
            className="stack-layer bottom-0"
            style={{ width: `${layer.width}cqw`, marginLeft: `${-layer.width / 2}cqw`, zIndex: i }}
            initial={{ y: `${-(layer.bottom + (still ? 0 : 60))}cqw`, x: "0cqw", opacity: 0 }}
            animate={{ y: `${-layer.bottom}cqw`, x: "0cqw", opacity: 1 }}
            exit={{ x: still ? "0cqw" : "90cqw", opacity: 0 }}
            transition={still ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 24, opacity: { duration: 0.2 } }}
          >
            <Image
              src={ingredientSrc(layer.id)}
              alt=""
              width={INGREDIENTS[layer.id].px[0]}
              height={INGREDIENTS[layer.id].px[1]}
              sizes="(min-width: 1024px) 36vw, 75vw"
              loading="eager"
              className="h-auto w-full"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
