import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { MODEL_IMAGES_BUCKET } from "./storage";
import type {
  ModelEditPayload,
  ModelItemRow,
  ModelRow,
  ModelSummary,
  ModelVariantRow,
  VariantItemPriceRow,
} from "./types";

export async function adminListModels(): Promise<ModelSummary[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("models")
    .select("id, slug, name, tagline, published, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ModelSummary[];
}

export async function adminGetModelEditPayload(
  id: string,
): Promise<ModelEditPayload | null> {
  const supabase = createSupabaseAdminClient();

  const { data: model, error } = await supabase
    .from("models")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!model) return null;

  const [variantsRes, itemsRes] = await Promise.all([
    supabase
      .from("model_variants")
      .select("*")
      .eq("model_id", id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("model_items")
      .select("*")
      .eq("model_id", id)
      .order("sort_order", { ascending: true }),
  ]);
  if (variantsRes.error) throw variantsRes.error;
  if (itemsRes.error) throw itemsRes.error;

  const variantIds = (variantsRes.data ?? []).map((v) => v.id as string);
  let prices: VariantItemPriceRow[] = [];
  if (variantIds.length > 0) {
    const { data, error: pErr } = await supabase
      .from("variant_item_prices")
      .select("*")
      .in("variant_id", variantIds);
    if (pErr) throw pErr;
    prices = (data ?? []) as VariantItemPriceRow[];
  }

  return {
    ...(model as ModelRow),
    variants: (variantsRes.data ?? []) as ModelVariantRow[],
    items: (itemsRes.data ?? []) as ModelItemRow[],
    prices,
  };
}

export type ModelGeneralInput = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  area: string;
  dimensions: string;
  description: string;
  published: boolean;
  sort_order: number;
};

export async function adminCreateModel(input: ModelGeneralInput): Promise<ModelRow> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("models")
    .insert({
      slug: input.slug,
      name: input.name,
      tagline: input.tagline,
      category: input.category,
      area: input.area,
      dimensions: input.dimensions,
      description: input.description,
      published: input.published,
      sort_order: input.sort_order,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as ModelRow;
}

export async function adminUpdateModelGeneral(
  id: string,
  input: ModelGeneralInput,
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("models")
    .update({
      slug: input.slug,
      name: input.name,
      tagline: input.tagline,
      category: input.category,
      area: input.area,
      dimensions: input.dimensions,
      description: input.description,
      published: input.published,
      sort_order: input.sort_order,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function adminUpdateModelFicha(
  id: string,
  input: { specs: { label: string; value: string }[]; materials: string[] },
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("models")
    .update({ specs: input.specs, materials: input.materials })
    .eq("id", id);
  if (error) throw error;
}

export async function adminUpdateModelCualidades(
  id: string,
  input: { installation: string; customization: string; uses: string[] },
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("models")
    .update({
      installation: input.installation,
      customization: input.customization,
      uses: input.uses,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function adminSetImageKeys(
  id: string,
  keys: string[],
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("models")
    .update({ image_keys: keys })
    .eq("id", id);
  if (error) throw error;
}

export async function adminUploadImage(
  modelId: string,
  file: File,
): Promise<string> {
  const supabase = createSupabaseAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const key = `${modelId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const arrayBuf = await file.arrayBuffer();
  const { error } = await supabase.storage
    .from(MODEL_IMAGES_BUCKET)
    .upload(key, new Uint8Array(arrayBuf), {
      contentType: file.type || undefined,
      upsert: false,
    });
  if (error) throw error;
  return key;
}

export async function adminRemoveImage(key: string): Promise<void> {
  if (key.startsWith("/") || key.startsWith("http://") || key.startsWith("https://")) {
    // Legacy /public/ asset — nothing to remove from storage.
    return;
  }
  const supabase = createSupabaseAdminClient();
  await supabase.storage.from(MODEL_IMAGES_BUCKET).remove([key]);
}

export async function adminDeleteModel(id: string): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("models").delete().eq("id", id);
  if (error) throw error;
}

// --- Items -----------------------------------------------------------------

export type ItemInput = {
  id?: string;
  name: string;
  is_mandatory: boolean;
  min_qty: number;
  max_qty: number;
  default_qty: number;
  sort_order: number;
};

export async function adminReplaceItems(
  modelId: string,
  items: ItemInput[],
): Promise<{ id: string }[]> {
  const supabase = createSupabaseAdminClient();
  const keepIds = items.filter((i) => i.id).map((i) => i.id as string);

  if (keepIds.length > 0) {
    const { error } = await supabase
      .from("model_items")
      .delete()
      .eq("model_id", modelId)
      .not("id", "in", `(${keepIds.map((x) => `"${x}"`).join(",")})`);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("model_items")
      .delete()
      .eq("model_id", modelId);
    if (error) throw error;
  }

  // Explicit update-vs-insert per row guarantees the returned order
  // matches the input order — callers may need the mapping.
  const result: { id: string }[] = [];
  for (const i of items) {
    if (i.id) {
      const { error } = await supabase
        .from("model_items")
        .update({
          name: i.name,
          is_mandatory: i.is_mandatory,
          min_qty: i.min_qty,
          max_qty: i.max_qty,
          default_qty: i.default_qty,
          sort_order: i.sort_order,
        })
        .eq("id", i.id);
      if (error) throw error;
      result.push({ id: i.id });
    } else {
      const { data, error } = await supabase
        .from("model_items")
        .insert({
          model_id: modelId,
          name: i.name,
          is_mandatory: i.is_mandatory,
          min_qty: i.min_qty,
          max_qty: i.max_qty,
          default_qty: i.default_qty,
          sort_order: i.sort_order,
        })
        .select("id")
        .single();
      if (error) throw error;
      result.push({ id: data.id as string });
    }
  }
  return result;
}

// --- Variants + prices -----------------------------------------------------

export type VariantInput = {
  id?: string;
  name: string;
  surface_m2: number | null;
  units_per_container: number;
  sort_order: number;
};

export type PriceInput = {
  variant_id: string; // tmp id for new variants is OK — we resolve by index in the caller
  item_id: string;
  fob_price_usd: number | null; // null = not offered
};

export async function adminReplaceVariants(
  modelId: string,
  variants: VariantInput[],
): Promise<{ id: string }[]> {
  const supabase = createSupabaseAdminClient();
  const keepIds = variants.filter((v) => v.id).map((v) => v.id as string);

  if (keepIds.length > 0) {
    const { error } = await supabase
      .from("model_variants")
      .delete()
      .eq("model_id", modelId)
      .not("id", "in", `(${keepIds.map((x) => `"${x}"`).join(",")})`);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("model_variants")
      .delete()
      .eq("model_id", modelId);
    if (error) throw error;
  }

  const result: { id: string }[] = [];
  for (const v of variants) {
    if (v.id) {
      const { error } = await supabase
        .from("model_variants")
        .update({
          name: v.name,
          surface_m2: v.surface_m2,
          units_per_container: v.units_per_container,
          sort_order: v.sort_order,
        })
        .eq("id", v.id);
      if (error) throw error;
      result.push({ id: v.id });
    } else {
      const { data, error } = await supabase
        .from("model_variants")
        .insert({
          model_id: modelId,
          name: v.name,
          surface_m2: v.surface_m2,
          units_per_container: v.units_per_container,
          sort_order: v.sort_order,
        })
        .select("id")
        .single();
      if (error) throw error;
      result.push({ id: data.id as string });
    }
  }
  return result;
}

export async function adminReplacePrices(
  prices: { variant_id: string; item_id: string; fob_price_usd: number }[],
  variantIds: string[],
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  // Wipe all prices for these variants, then insert the submitted set.
  if (variantIds.length === 0) return;
  const { error: delErr } = await supabase
    .from("variant_item_prices")
    .delete()
    .in("variant_id", variantIds);
  if (delErr) throw delErr;

  if (prices.length === 0) return;
  const { error } = await supabase
    .from("variant_item_prices")
    .insert(prices);
  if (error) throw error;
}
