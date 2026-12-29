import { BurgerForm } from "@/components/admin/BurgerForm";
import { Btn, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: "Add a burger" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function NewBurgerPage() {
  await requireAdmin();
  return (
    <>
      <PageHead title="Add a burger"><Btn href="/admin/menu" variant="outline">Back to menu</Btn></PageHead>
      <BurgerForm />
    </>
  );
}
