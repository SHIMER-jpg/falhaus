"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.email({ message: "Ingresá un email válido." }).trim(),
  password: z.string().min(1, { message: "Ingresá tu contraseña." }),
});

export type SignInState =
  | { status: "idle" }
  | { status: "error"; message: string };

function safeNext(raw: FormDataEntryValue | null, fallback: string): string {
  // Only allow same-origin relative paths to prevent open-redirects.
  if (typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}

export async function signIn(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0].message };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { status: "error", message: "Email o contraseña incorrectos." };
  }

  redirect(safeNext(formData.get("next"), "/"));
}

export async function signOut(formData: FormData): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(safeNext(formData.get("next"), "/"));
}
