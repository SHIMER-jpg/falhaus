"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { validateImageUpload } from "@/lib/models/image-upload";
import { requireAdmin } from "@/lib/auth/guard";
import {
  adminCreateModel,
  adminDeleteModel,
  adminRemoveImage,
  adminReplaceItems,
  adminReplacePrices,
  adminReplaceVariants,
  adminSetImageKeys,
  adminUpdateModelCualidades,
  adminUpdateModelFicha,
  adminUpdateModelGeneral,
  adminCreateImageUpload,
} from "@/lib/models/admin";

export type ActionState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

const slugRegex = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

const generalSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "El slug es obligatorio.")
    .max(60)
    .regex(slugRegex, "Slug inválido (solo minúsculas, números y guiones)."),
  name: z.string().trim().min(1, "El nombre es obligatorio.").max(120),
  tagline: z.string().trim().max(280).default(""),
  category: z.string().trim().max(120).default(""),
  area: z.string().trim().max(120).default(""),
  dimensions: z.string().trim().max(300).default(""),
  description: z.string().trim().max(4000).default(""),
  published: z.coerce.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});

function parseFormBoolean(value: FormDataEntryValue | null): boolean {
  if (value === null) return false;
  const v = String(value).toLowerCase();
  return v === "on" || v === "true" || v === "1";
}

export async function createModelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = generalSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    tagline: formData.get("tagline") ?? "",
    category: formData.get("category") ?? "",
    area: formData.get("area") ?? "",
    dimensions: formData.get("dimensions") ?? "",
    description: formData.get("description") ?? "",
    published: parseFormBoolean(formData.get("published")),
    sort_order: formData.get("sort_order") ?? 0,
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  try {
    const row = await adminCreateModel(parsed.data);
    revalidatePath("/admin/modelos");
    revalidatePath("/");
    revalidatePath(`/modelos/${row.slug}`);
    redirect(`/admin/modelos/${row.id}`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error inesperado.";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return { status: "error", message: "Ya existe un modelo con ese slug." };
    }
    return { status: "error", message: msg };
  }
}

export async function updateGeneralAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = generalSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    tagline: formData.get("tagline") ?? "",
    category: formData.get("category") ?? "",
    area: formData.get("area") ?? "",
    dimensions: formData.get("dimensions") ?? "",
    description: formData.get("description") ?? "",
    published: parseFormBoolean(formData.get("published")),
    sort_order: formData.get("sort_order") ?? 0,
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  try {
    await adminUpdateModelGeneral(id, parsed.data);
    revalidatePath("/admin/modelos");
    revalidatePath(`/admin/modelos/${id}`);
    revalidatePath("/");
    revalidatePath(`/modelos/${parsed.data.slug}`);
    return { status: "success", message: "Cambios guardados." };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error inesperado.";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return { status: "error", message: "Ya existe otro modelo con ese slug." };
    }
    return { status: "error", message: msg };
  }
}

const specsSchema = z.array(
  z.object({
    label: z.string().trim().min(1).max(200),
    value: z.string().trim().min(1).max(1000),
  }),
);

export async function updateFichaAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  let specs: { label: string; value: string }[];
  try {
    const raw = JSON.parse(String(formData.get("specs") ?? "[]"));
    const parsed = specsSchema.safeParse(raw);
    if (!parsed.success) {
      return { status: "error", message: "Specs inválidas." };
    }
    specs = parsed.data;
  } catch {
    return { status: "error", message: "Specs JSON inválido." };
  }
  const materials = String(formData.get("materials") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    await adminUpdateModelFicha(id, { specs, materials });
    revalidatePath(`/admin/modelos/${id}`);
    return { status: "success", message: "Ficha actualizada." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}

export async function updateCualidadesAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const installation = String(formData.get("installation") ?? "").trim();
  const customization = String(formData.get("customization") ?? "").trim();
  const uses = String(formData.get("uses") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    await adminUpdateModelCualidades(id, { installation, customization, uses });
    revalidatePath(`/admin/modelos/${id}`);
    return { status: "success", message: "Cualidades actualizadas." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}

const itemsSchema = z.array(
  z.object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(1).max(200),
    is_mandatory: z.boolean(),
    min_qty: z.number().int().min(0),
    max_qty: z.number().int().min(0),
    default_qty: z.number().int().min(0),
    sort_order: z.number().int(),
  }).refine((i) => i.min_qty <= i.max_qty, "min_qty debe ser ≤ max_qty")
    .refine((i) => i.default_qty >= i.min_qty && i.default_qty <= i.max_qty, "default_qty fuera de rango"),
);

export async function replaceItemsAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  let items: z.infer<typeof itemsSchema>;
  try {
    const raw = JSON.parse(String(formData.get("items") ?? "[]"));
    const parsed = itemsSchema.safeParse(raw);
    if (!parsed.success) {
      return { status: "error", message: parsed.error.issues[0]?.message ?? "Items inválidos." };
    }
    items = parsed.data;
  } catch {
    return { status: "error", message: "Items JSON inválido." };
  }
  try {
    await adminReplaceItems(id, items);
    revalidatePath(`/admin/modelos/${id}`);
    return { status: "success", message: "Catálogo de ítems guardado." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}

const variantsPayloadSchema = z.object({
  variants: z.array(
    z.object({
      id: z.string().uuid().optional(),
      tempId: z.string().optional(),
      name: z.string().trim().min(1).max(120),
      surface_m2: z.number().nullable(),
      units_per_container: z.number().int().min(1),
      sort_order: z.number().int(),
    }),
  ),
  prices: z.array(
    z.object({
      variant_id: z.string(),       // may be a tempId; we'll map on the server
      item_id: z.string().uuid(),
      fob_price_usd: z.number().nullable(),
    }),
  ),
});

export async function replaceVariantsAndPricesAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  let payload: z.infer<typeof variantsPayloadSchema>;
  try {
    const raw = JSON.parse(String(formData.get("payload") ?? "{}"));
    const parsed = variantsPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return { status: "error", message: parsed.error.issues[0]?.message ?? "Payload inválido." };
    }
    payload = parsed.data;
  } catch {
    return { status: "error", message: "Payload JSON inválido." };
  }

  try {
    // Upsert variants (id stays for existing rows; new rows insert and we
    // get fresh UUIDs back). We need to map tempIds → real UUIDs for prices.
    const variantInputs = payload.variants.map((v) => ({
      id: v.id,
      name: v.name,
      surface_m2: v.surface_m2,
      units_per_container: v.units_per_container,
      sort_order: v.sort_order,
    }));
    const upserted = await adminReplaceVariants(id, variantInputs);

    // adminReplaceVariants returns rows in the order they were sent.
    const tempMap = new Map<string, string>();
    payload.variants.forEach((v, i) => {
      const realId = upserted[i]?.id;
      if (!realId) return;
      if (v.tempId) tempMap.set(v.tempId, realId);
      if (v.id) tempMap.set(v.id, realId);
    });

    const variantIds = upserted.map((u) => u.id);
    const priceRows = payload.prices
      .filter((p) => p.fob_price_usd !== null && p.fob_price_usd !== undefined)
      .map((p) => ({
        variant_id: tempMap.get(p.variant_id) ?? p.variant_id,
        item_id: p.item_id,
        fob_price_usd: p.fob_price_usd as number,
      }))
      .filter((p) => variantIds.includes(p.variant_id));

    await adminReplacePrices(priceRows, variantIds);
    revalidatePath(`/admin/modelos/${id}`);
    return { status: "success", message: "Variantes y precios guardados." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}

export async function createImageUploadAction(
  id: string,
  file: { size: number; type: string },
): Promise<{ key: string; url: string; signedUrl: string } | { error: string }> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { error: "Modelo inválido." };
  const validationError = validateImageUpload(file);
  if (validationError) return { error: validationError };
  try {
    const { key, signedUrl } = await adminCreateImageUpload(id, file.type);
    const { resolveImageUrl } = await import("@/lib/models/storage");
    return { key, signedUrl, url: resolveImageUrl(key) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al preparar la subida." };
  }
}

const imageKeysSchema = z.array(z.string().min(1));

export async function setImageKeysAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  let keys: string[];
  let removed: string[] = [];
  try {
    keys = imageKeysSchema.parse(JSON.parse(String(formData.get("keys") ?? "[]")));
    if (formData.get("removed")) {
      removed = imageKeysSchema.parse(JSON.parse(String(formData.get("removed"))));
    }
  } catch {
    return { status: "error", message: "Lista de imágenes inválida." };
  }
  try {
    await adminSetImageKeys(id, keys);
    // Best-effort delete from storage; ignore failures so a stale object
    // doesn't block the metadata update.
    await Promise.all(removed.map((k) => adminRemoveImage(k).catch(() => undefined)));
    revalidatePath(`/admin/modelos/${id}`);
    return { status: "success", message: "Galería actualizada." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}

export async function deleteModelAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await adminDeleteModel(id);
  revalidatePath("/admin/modelos");
}
