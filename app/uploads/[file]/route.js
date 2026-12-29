import { readFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "@/lib/server/db";

/** Burger photos uploaded in the admin. File names are generated, never chosen by a person. */
export async function GET(request, { params }) {
  const { file } = await params;
  if (!/^[a-z0-9-]+\.webp$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const image = await readFile(path.join(/* turbopackIgnore: true */ DATA_DIR, "uploads", file));
    return new Response(image, {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
