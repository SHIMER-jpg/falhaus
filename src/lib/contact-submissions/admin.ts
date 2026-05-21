import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ContactModelOption, ContactSubmissionRow } from "./types";

export type AdminListContactSubmissionsResult = {
  rows: ContactSubmissionRow[];
  total: number;
};

export async function adminListContactSubmissions(
  { page = 1, pageSize = 25 }: { page?: number; pageSize?: number } = {},
): Promise<AdminListContactSubmissionsResult> {
  const supabase = createSupabaseAdminClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) throw error;
  return {
    rows: (data ?? []) as ContactSubmissionRow[],
    total: count ?? 0,
  };
}

export type InsertContactSubmissionInput = {
  name: string;
  email: string;
  phone: string;
  use_case: string;
};

export async function adminInsertContactSubmission(
  input: InsertContactSubmissionInput,
): Promise<{ id: string }> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("contact_submissions")
    .insert({
      name: input.name,
      email: input.email,
      phone: input.phone,
      use_case: input.use_case,
    })
    .select("id")
    .single();
  if (error) throw error;
  return { id: data.id as string };
}

export async function adminSetContactSubmissionContacted(
  id: string,
  contacted: boolean,
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("contact_submissions")
    .update({
      contacted,
      contacted_at: contacted ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function adminListContactModelOptions(): Promise<ContactModelOption[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("models")
    .select("slug, name")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ContactModelOption[];
}
