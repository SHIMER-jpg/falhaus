"use server";

import { promises as fs } from "node:fs";
import path from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { QuotePdf, type QuotePdfInput } from "@/lib/cotizador/pdf-doc";

async function requireSignedIn() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sesión expirada. Volvé a entrar.");
  return user;
}

export type QuotePdfClientInput = Omit<
  QuotePdfInput,
  "generated_at" | "modelImageDataUrl" | "logoDataUrl" | "quoteNumber"
> & {
  // Plain URL or /public/ path. The action loads it into a data URL.
  modelImageSrc?: string | null;
};

function mimeFromPath(p: string): string {
  const ext = p.toLowerCase().split(".").pop() ?? "";
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "avif") return "image/avif";
  if (ext === "svg") return "image/svg+xml";
  return "application/octet-stream";
}

/**
 * Resolves an image source (a `/public/...` path or an absolute URL) into a
 * `data:` URL. Returns null on failure — the PDF gracefully skips the image
 * if this returns null.
 */
async function loadImageAsDataUrl(src: string | null | undefined): Promise<string | null> {
  if (!src) return null;
  try {
    if (src.startsWith("/")) {
      const full = path.join(process.cwd(), "public", src.replace(/^\/+/, ""));
      const bytes = await fs.readFile(full);
      return `data:${mimeFromPath(src)};base64,${bytes.toString("base64")}`;
    }
    if (src.startsWith("http://") || src.startsWith("https://")) {
      const res = await fetch(src, { cache: "no-store" });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      const ct = res.headers.get("content-type") || mimeFromPath(src.split("?")[0]);
      return `data:${ct};base64,${buf.toString("base64")}`;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Renders the cotización PDF server-side and returns it as a base64 string
 * for the client to download. Keeps internal numbers out of the network
 * payload — only the customer-facing fields cross the wire.
 */
export async function generateQuotePdfAction(
  input: QuotePdfClientInput,
): Promise<{ ok: true; base64: string; filename: string } | { ok: false; error: string }> {
  try {
    await requireSignedIn();

    if (!input.modelName || !input.variantName) {
      return { ok: false, error: "Falta el modelo o la variante." };
    }
    if (!Number.isFinite(input.precio_venta_usd) || input.precio_venta_usd <= 0) {
      return { ok: false, error: "Precio inválido." };
    }

    const [modelImageDataUrl, logoDataUrl] = await Promise.all([
      loadImageAsDataUrl(input.modelImageSrc ?? null),
      loadImageAsDataUrl("/FALHAUS_ISOLOGO_HORIZONTAL_CLAIM.png"),
    ]);

    const buf = await renderToBuffer(
      QuotePdf({
        userEmail: input.userEmail,
        modelName: input.modelName,
        variantName: input.variantName,
        items: input.items,
        precio_venta_usd: input.precio_venta_usd,
        iva_pct: input.iva_pct,
        generated_at: new Date().toISOString(),
        modelImageDataUrl,
        logoDataUrl,
      }),
    );
    const base64 = Buffer.from(buf).toString("base64");
    const safeModel = input.modelName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const safeVariant = input.variantName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const filename = `falhaus-${safeModel}-${safeVariant}-${new Date().toISOString().slice(0, 10)}.pdf`;
    return { ok: true, base64, filename };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error al generar el PDF." };
  }
}
