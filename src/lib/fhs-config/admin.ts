import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { FhsConfig, FhsConfigInput } from "./types";

export async function adminGetFhsConfig(): Promise<FhsConfig> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("fhs_config")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    const { data: inserted, error: insErr } = await supabase
      .from("fhs_config")
      .insert({ id: 1 })
      .select("*")
      .single();
    if (insErr) throw insErr;
    return inserted as FhsConfig;
  }
  return data as FhsConfig;
}

export async function adminUpdateFhsConfig(
  input: FhsConfigInput,
  updatedBy: string | null,
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("fhs_config")
    .update({ ...input, updated_by: updatedBy })
    .eq("id", 1);
  if (error) throw error;
}
