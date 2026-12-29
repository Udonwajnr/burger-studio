import { notFound } from "next/navigation";
import { BurgerForm } from "@/components/admin/BurgerForm";
import { Btn, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { readBurger } from "@/lib/server/shop";

export const metadata = { title: "Edit burger" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function EditBurgerPage({ params }) {
  await requireAdmin();
  const burger = readBurger((await params).slug);
  if (!burger) notFound();
  return (
    <>
      <PageHead title={burger.name}><Btn href="/admin/menu" variant="outline">Back to menu</Btn></PageHead>
      <BurgerForm key={burger.slug} burger={burger} />
    </>
  );
}
