import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminGetFhsConfig } from "@/lib/fhs-config/admin";
import type {
  ModelItemRow,
  ModelVariantRow,
  VariantItemPriceRow,
} from "@/lib/models";
import type { FhsConfig } from "@/lib/fhs-config/types";

/**
 * Model summary as exposed to the cotizador UI. Only fields needed for the
 * pickers — no description / images / specs.
 */
export type QuoteModelSummary = {
  id: string;
  slug: string;
  name: string;
};

/**
 * Full data the cotizador needs once the user picks a model:
 *   - the variants
 *   - the item catalog (model-level)
 *   - the variant×item price grid
 *   - the global FHS config
 *
 * Reads go through the service-role client because RLS hides
 * variant_item_prices from anon by default, and we always require an
 * authenticated session at the page level before calling this.
 */
export type QuoteModelData = {
  model: QuoteModelSummary;
  variants: ModelVariantRow[];
  items: ModelItemRow[];
  prices: VariantItemPriceRow[];
  config: FhsConfig;
};

export async function listQuoteModels(): Promise<QuoteModelSummary[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("models")
    .select("id, slug, name")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as QuoteModelSummary[];
}

export async function loadQuoteModelData(
  modelId: string,
): Promise<QuoteModelData | null> {
  const supabase = createSupabaseAdminClient();

  const { data: model, error: mErr } = await supabase
    .from("models")
    .select("id, slug, name")
    .eq("id", modelId)
    .eq("published", true)
    .maybeSingle();
  if (mErr) throw mErr;
  if (!model) return null;

  const [variantsRes, itemsRes, config] = await Promise.all([
    supabase
      .from("model_variants")
      .select("*")
      .eq("model_id", modelId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("model_items")
      .select("*")
      .eq("model_id", modelId)
      .order("sort_order", { ascending: true }),
    adminGetFhsConfig(),
  ]);
  if (variantsRes.error) throw variantsRes.error;
  if (itemsRes.error) throw itemsRes.error;

  const variantIds = (variantsRes.data ?? []).map((v) => v.id as string);
  let prices: VariantItemPriceRow[] = [];
  if (variantIds.length > 0) {
    const { data, error } = await supabase
      .from("variant_item_prices")
      .select("*")
      .in("variant_id", variantIds);
    if (error) throw error;
    prices = (data ?? []) as VariantItemPriceRow[];
  }

  return {
    model: model as QuoteModelSummary,
    variants: (variantsRes.data ?? []) as ModelVariantRow[],
    items: (itemsRes.data ?? []) as ModelItemRow[],
    prices,
    config,
  };
}
