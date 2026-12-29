import { SITE } from "@/lib/site";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/checkout", "/order"] },
    sitemap: new URL("/sitemap.xml", SITE.url).href,
  };
}
