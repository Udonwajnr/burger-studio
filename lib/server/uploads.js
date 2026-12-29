import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { DATA_DIR } from "./db";

const DIR = path.join(/* turbopackIgnore: true */ DATA_DIR, "uploads");
export const MAX_UPLOAD = 8 * 1024 * 1024;

/** Re-encodes the image, which also strips metadata and rejects anything that isn't a picture. */
export async function savePhoto(file) {
  const image = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
    .rotate()
    .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  await mkdir(DIR, { recursive: true });
  const name = `${randomUUID()}.webp`;
  await writeFile(path.join(DIR, name), image);
  return `/uploads/${name}`;
}

export async function deletePhoto(src) {
  const name = src?.match(/^\/uploads\/([a-z0-9-]+\.webp)$/)?.[1];
  if (name) await unlink(path.join(DIR, name)).catch(() => {});
}
