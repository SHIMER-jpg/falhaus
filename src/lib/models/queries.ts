import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolveImageUrls } from "./storage";
import type {
  ModelDetail,
  ModelRow,
  ModelSummary,
  ModelVariantRow,
} from "./types";

export async function listPublishedModels(): Promise<ModelSummary[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("models")
    .select("id, slug, name, tagline, published, sort_order")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ModelSummary[];
}

export async function getModelDetailBySlug(
  slug: string,
): Promise<ModelDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("models")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const model = data as ModelRow;

  const { data: variants, error: vErr } = await supabase
    .from("model_variants")
    .select("*")
    .eq("model_id", model.id)
    .order("sort_order", { ascending: true });
  if (vErr) throw vErr;

  return {
    ...model,
    images: resolveImageUrls(model.image_keys),
    variants: (variants ?? []) as ModelVariantRow[],
  };
}

export async function getAdjacentModels(slug: string): Promise<{
  prev: ModelSummary;
  next: ModelSummary;
} | null> {
  const models = await listPublishedModels();
  if (models.length === 0) return null;
  const i = models.findIndex((m) => m.slug === slug);
  if (i < 0) return null;
  const len = models.length;
  return {
    prev: models[(i - 1 + len) % len],
    next: models[(i + 1) % len],
  };
}
