import { BagDrawer } from "@/components/shop/BagDrawer";
import { ShopProvider } from "@/components/shop/ShopProvider";
import { getShop } from "@/lib/server/shop";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SmoothScroll } from "./SmoothScroll";

/** Everything around a public page. The admin doesn't use this. */
export async function ShopChrome({ children }) {
  const shop = await getShop();
  return (
    <ShopProvider shop={shop}>
      <a href="#main" className="fixed left-4 top-0 z-50 -translate-y-full rounded-b-lg bg-char px-4 py-3 text-cream focus:translate-y-0">
        Skip to content
      </a>
      <SmoothScroll />
      <Header />
      <main id="main">{children}</main>
      <Footer settings={shop.settings} />
      <BagDrawer />
    </ShopProvider>
  );
}
