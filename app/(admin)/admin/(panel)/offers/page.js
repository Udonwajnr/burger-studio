import { DealsForm } from "@/components/admin/DealsForm";
import { PromoManager } from "@/components/admin/PromoManager";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { readPromos, readSettings } from "@/lib/server/shop";

export const metadata = { title: "Offers" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function OffersPage() {
  await requireAdmin();
  return (
    <>
      <PageHead title="Offers" />
      <PromoManager promos={readPromos()} />
      <div className="mt-6"><DealsForm settings={readSettings()} /></div>
    </>
  );
}
