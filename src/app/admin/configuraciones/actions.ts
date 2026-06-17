"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guard";
import { adminUpdateFhsConfig } from "@/lib/fhs-config/admin";
import { FHS_CONFIG_FIELDS, type FhsConfigInput } from "@/lib/fhs-config/types";

export type ActionState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

const numeric = (label: string, opts: { allowOver100?: boolean } = {}) =>
  z.coerce
    .number({ error: () => ({ message: `${label}: número inválido.` }) })
    .min(0, `${label} debe ser ≥ 0.`)
    .refine((v) => opts.allowOver100 || v < 100, `${label} debe ser < 100.`);

const schema = z.object({
  usd_per_m2: numeric("Precio por m²", { allowOver100: true }),
  cellphone: z
    .string({ error: () => ({ message: "Celular: valor inválido." }) })
    .trim()
    .min(1, "Celular: completá el número."),
  profit_per_container_usd: numeric("Ganancia por contenedor", { allowOver100: true }),
  bank_expenses_pct: numeric("Gastos bancarios %"),
  freight_declared_per_container_usd: numeric("Flete declarado por contenedor", { allowOver100: true }),
  freight_real_per_container_usd: numeric("Flete real por contenedor", { allowOver100: true }),
  insurance_pct: numeric("Seguro %"),
  derechos_pct: numeric("Derechos %"),
  tasa_estadistica_pct: numeric("Tasa estadística %"),
  iva_pct: numeric("IVA %"),
  iva_adicional_pct: numeric("IVA adicional %"),
  ganancias_pct: numeric("Ganancias %"),
  iibb_pct: numeric("IIBB %"),
  asim_flat_usd: numeric("ASIM", { allowOver100: true }),
  terminal_rojo_usd: numeric("Terminal rojo", { allowOver100: true }),
  flete_local_usd: numeric("Flete local", { allowOver100: true }),
  honorarios_despachante_usd: numeric("Honorarios despachante", { allowOver100: true }),
}) satisfies z.ZodType<FhsConfigInput>;

export async function updateFhsConfigAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const raw: Record<string, FormDataEntryValue | null> = {};
  for (const f of FHS_CONFIG_FIELDS) raw[f.key] = formData.get(f.key);

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  try {
    await adminUpdateFhsConfig(parsed.data, user.id);
    revalidatePath("/admin/configuraciones");
    return { status: "success", message: "Configuración guardada." };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Error inesperado." };
  }
}
