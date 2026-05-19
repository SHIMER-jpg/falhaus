"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminUpsertQuoteSession } from "@/lib/quote-sessions/admin";
import type { QuoteSessionItem } from "@/lib/quote-sessions/types";

export type UpsertSessionClientInput = {
  id?: string;
  model_id: string;
  model_slug: string;
  model_name: string;
  variant_id: string;
  variant_name: string;
  selected_items: QuoteSessionItem[];
  last_total_usd: number | null;
  closed: boolean;
};

export async function upsertQuoteSessionAction(
  input: UpsertSessionClientInput,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { ok: false, error: "Sesión expirada." };
    }

    // Soft sanitisation: cap selected_items at 200 entries; trim names; clamp qty.
    const items = (input.selected_items ?? [])
      .slice(0, 200)
      .map((it) => ({
        name: String(it.name ?? "").slice(0, 200),
        qty: Number.isFinite(it.qty) ? Math.max(0, Math.floor(it.qty)) : 0,
      }))
      .filter((it) => it.name.length > 0);

    const { id } = await adminUpsertQuoteSession({
      id: input.id,
      user_id: user.id,
      user_email: user.email ?? "",
      model_id: input.model_id || null,
      model_slug: input.model_slug || "",
      model_name: input.model_name || "",
      variant_id: input.variant_id || null,
      variant_name: input.variant_name || "",
      selected_items: items,
      last_total_usd:
        input.last_total_usd != null && Number.isFinite(input.last_total_usd)
          ? input.last_total_usd
          : null,
      closed: !!input.closed,
    });

    return { ok: true, id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error inesperado." };
  }
}
