import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminGetFhsConfig } from "@/lib/fhs-config/admin";
import { resolveImageUrl } from "@/lib/models/storage";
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
  hero_image_url: string | null;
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
    .select("id, slug, name, image_keys")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((m) => ({
    id: m.id as string,
    slug: m.slug as string,
    name: m.name as string,
    hero_image_url:
      ((m.image_keys ?? []) as string[])[0]
        ? resolveImageUrl(((m.image_keys ?? []) as string[])[0])
        : null,
  }));
}

export async function loadQuoteModelData(
  modelId: string,
): Promise<QuoteModelData | null> {
  const supabase = createSupabaseAdminClient();

  const { data: model, error: mErr } = await supabase
    .from("models")
    .select("id, slug, name, image_keys")
    .eq("id", modelId)
    .eq("published", true)
    .maybeSingle();
  if (mErr) throw mErr;
  if (!model) return null;

  const heroKey = ((model.image_keys ?? []) as string[])[0];
  const modelSummary: QuoteModelSummary = {
    id: model.id as string,
    slug: model.slug as string,
    name: model.name as string,
    hero_image_url: heroKey ? resolveImageUrl(heroKey) : null,
  };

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
    model: modelSummary,
    variants: (variantsRes.data ?? []) as ModelVariantRow[],
    items: (itemsRes.data ?? []) as ModelItemRow[],
    prices,
    config,
  };
}
