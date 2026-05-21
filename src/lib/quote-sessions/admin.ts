import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  QuoteSessionItem,
  QuoteSessionRow,
  QuoteSessionSummary,
} from "./types";

export type AdminListQuoteSessionsResult = {
  rows: QuoteSessionSummary[];
  total: number;
};

export async function adminListQuoteSessions(
  { page = 1, pageSize = 25 }: { page?: number; pageSize?: number } = {},
): Promise<AdminListQuoteSessionsResult> {
  const supabase = createSupabaseAdminClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from("quote_sessions")
    .select(
      "id, user_email, model_name, variant_name, last_total_usd, closed, updated_at",
      { count: "exact" },
    )
    .order("updated_at", { ascending: false })
    .range(from, to);
  if (error) throw error;
  return {
    rows: (data ?? []) as QuoteSessionSummary[],
    total: count ?? 0,
  };
}

export async function adminGetQuoteSession(id: string): Promise<QuoteSessionRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("quote_sessions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return data as QuoteSessionRow;
}

export type UpsertQuoteSessionInput = {
  id?: string;
  user_id: string | null;
  user_email: string;
  model_id: string | null;
  model_slug: string;
  model_name: string;
  variant_id: string | null;
  variant_name: string;
  selected_items: QuoteSessionItem[];
  last_total_usd: number | null;
  closed: boolean;
};

export async function adminUpsertQuoteSession(
  input: UpsertQuoteSessionInput,
): Promise<{ id: string }> {
  const supabase = createSupabaseAdminClient();

  const baseRow = {
    user_id: input.user_id,
    user_email: input.user_email,
    model_id: input.model_id,
    model_slug: input.model_slug,
    model_name: input.model_name,
    variant_id: input.variant_id,
    variant_name: input.variant_name,
    selected_items: input.selected_items,
    last_total_usd: input.last_total_usd,
    closed: input.closed,
    closed_at: input.closed ? new Date().toISOString() : null,
  };

  if (input.id) {
    const { error } = await supabase
      .from("quote_sessions")
      .update(baseRow)
      .eq("id", input.id);
    if (error) throw error;
    return { id: input.id };
  }

  const { data, error } = await supabase
    .from("quote_sessions")
    .insert(baseRow)
    .select("id")
    .single();
  if (error) throw error;
  return { id: data.id as string };
}
