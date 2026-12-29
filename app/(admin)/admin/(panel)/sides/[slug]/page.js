import { notFound } from "next/navigation";
import { SideForm } from "@/components/admin/SideForm";
import { Btn, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { readSide } from "@/lib/server/shop";

export const metadata = { title: "Edit item" };

// Always read fresh, so opening this page waits for the server.
export const instant = false;

export default async function EditSidePage({ params }) {
  await requireAdmin();
  const side = readSide((await params).slug);
  if (!side) notFound();
  return (
    <>
      <PageHead title={side.name}><Btn href="/admin/menu" variant="outline">Back to menu</Btn></PageHead>
      <SideForm key={side.slug} side={side} />
    </>
  );
}
