const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export function validateImageUpload(file: { size: number; type: string }): string | null {
  if (!Number.isFinite(file.size) || file.size <= 0) return "Archivo inválido.";
  if (file.size > MAX_IMAGE_BYTES) return "La imagen debe pesar como máximo 20 MB.";
  if (!IMAGE_TYPES.includes(file.type)) return "Usá una imagen PNG, JPEG, WebP o AVIF.";
  return null;
}

/** Sends image bytes directly to Storage, bypassing Server Action body limits. */
export async function uploadToSignedImageUrl(url: string, file: File, fetcher: typeof fetch = fetch): Promise<void> {
  const response = await fetcher(url, {
    method: "PUT",
    headers: { "Content-Type": file.type, "cache-control": "max-age=3600", "x-upsert": "false" },
    body: file,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || `Error al subir la imagen (${response.status}).`);
  }
}
