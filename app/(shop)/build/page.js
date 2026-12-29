import { notFound } from "next/navigation";
import { BurgerMaker } from "@/components/shop/BurgerMaker";
import { getShop } from "@/lib/server/shop";

export const metadata = {
  title: "Build your own burger",
  description: "Pick a bun, pile on the layers you like in any order, and we'll cook it exactly like that.",
};

export default async function BuildPage() {
  const { settings } = await getShop();
  if (!settings.buildEnabled) notFound();
  return <BurgerMaker />;
}
