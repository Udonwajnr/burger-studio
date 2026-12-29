"use client";

import { Button } from "@/components/ui/Button";
import { useShop } from "@/components/shop/ShopProvider";
import { addToBag } from "@/lib/store";

export function AddButton({ slug, children, ...props }) {
  const { burgers, sides } = useShop();
  const item = [...burgers, ...sides].find((x) => x.slug === slug);
  if (!item?.available) return <Button disabled {...props}>Sold out</Button>;
  return (
    <Button onClick={() => addToBag(slug)} {...props}>
      {children}
    </Button>
  );
}
