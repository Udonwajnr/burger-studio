import { getShop } from "@/lib/server/shop";
import { SITE } from "@/lib/site";

export default async function sitemap() {
  const { burgers, sides } = await getShop();
  const paths = ["/", "/menu", "/build", ...[...burgers, ...sides].map((b) => `/menu/${b.slug}`), "/ingredients", "/privacy"];
  return paths.map((path) => ({ url: new URL(path, SITE.url).href }));
}
