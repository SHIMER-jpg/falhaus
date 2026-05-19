"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loadQuoteModelData, type QuoteModelData } from "@/lib/cotizador/data";

async function requireSignedIn() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sesión expirada. Volvé a entrar.");
  return user;
}

export async function loadModelDataAction(
  modelId: string,
): Promise<{ ok: true; data: QuoteModelData } | { ok: false; error: string }> {
  try {
    await requireSignedIn();
    const data = await loadQuoteModelData(modelId);
    if (!data) return { ok: false, error: "Modelo no encontrado." };
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error inesperado." };
  }
}
