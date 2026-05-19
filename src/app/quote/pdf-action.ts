"use server";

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

export type QuotePdfClientInput = Omit<QuotePdfInput, "generated_at">;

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

    const buf = await renderToBuffer(
      QuotePdf({
        ...input,
        generated_at: new Date().toISOString(),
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
