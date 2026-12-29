import { PasswordForm } from "@/components/admin/PasswordForm";
import { SampleOrders } from "@/components/admin/SampleOrders";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PageHead, Panel } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { countSamples } from "@/lib/server/orders";
import { readSettings } from "@/lib/server/shop";

export const metadata = { title: "Settings" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const samples = countSamples();
  return (
    <>
      <PageHead title="Settings" />
      <SettingsForm settings={readSettings()} timeZones={Intl.supportedValuesOf("timeZone")} />
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Your password">
          <p className="-mt-2 mb-4">Signed in as {admin.email}. Changing it signs you out everywhere else.</p>
          <PasswordForm />
        </Panel>
        <Panel title="Sample orders">
          <p className="-mt-2 mb-4">{samples ? `There are ${samples} sample orders in your figures.` : "Fill the admin with labelled example orders to see how it looks when it's busy. Real orders are never touched."}</p>
          <SampleOrders present={samples > 0} />
        </Panel>
      </div>
    </>
  );
}
