import { SideForm } from "@/components/admin/SideForm";
import { Btn, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: "Add a side or drink" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function NewSidePage() {
  await requireAdmin();
  return (
    <>
      <PageHead title="Add a side or drink"><Btn href="/admin/menu" variant="outline">Back to menu</Btn></PageHead>
      <SideForm />
    </>
  );
}
