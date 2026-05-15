import "server-only";

export const MODEL_IMAGES_BUCKET = "model-images";

/**
 * Resolves an image key (as stored in `models.image_keys`) to a public URL.
 *
 * Two key shapes are supported:
 *  - Absolute path starting with "/" — served from /public (legacy models
 *    seeded from src/data/models/*.json + public/{slug}/).
 *  - Anything else — treated as a Supabase Storage object key inside the
 *    `model-images` bucket.
 */
export function resolveImageUrl(key: string): string {
  if (!key) return "";
  if (key.startsWith("/") || key.startsWith("http://") || key.startsWith("https://")) {
    return key;
  }
  const base = process.env.SUPABASE_URL;
  if (!base) return "";
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${MODEL_IMAGES_BUCKET}/${key}`;
}

export function resolveImageUrls(keys: string[]): string[] {
  return keys.map(resolveImageUrl).filter(Boolean);
}
