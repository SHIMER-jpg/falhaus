"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ROLES, type Role } from "@/lib/auth/admins";

const roleSchema = z.enum(ROLES);

const createSchema = z.object({
  email: z.email({ message: "Ingresá un email válido." }).trim().toLowerCase(),
  password: z.string().min(8, { message: "La contraseña debe tener al menos 8 caracteres." }),
  role: roleSchema,
});

const updateSchema = z.object({
  email: z.union([z.literal(""), z.email().trim().toLowerCase()]).optional(),
  password: z.union([z.literal(""), z.string().min(8)]).optional(),
  role: roleSchema.optional(),
});

export type ActionState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export async function createUser(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = createSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0].message };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    app_metadata: { role: parsed.data.role },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/admin/users");
  return { status: "success", message: "Usuario creado." };
}

export async function updateUser(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  if (!id) return { status: "error", message: "ID inválido." };

  const parsed = updateSchema.safeParse({
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
    role: formData.get("role") ?? undefined,
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0].message };
  }

  const attrs: {
    email?: string;
    password?: string;
    app_metadata?: { role: Role };
  } = {};
  if (parsed.data.email) attrs.email = parsed.data.email;
  if (parsed.data.password) attrs.password = parsed.data.password;
  if (parsed.data.role) attrs.app_metadata = { role: parsed.data.role };

  if (Object.keys(attrs).length === 0) {
    return { status: "error", message: "Nada para actualizar." };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, attrs);
  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
  return { status: "success", message: "Usuario actualizado." };
}

export async function deleteUser(formData: FormData): Promise<void> {
  const current = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  if (id === current.id) return; // never let an admin delete themselves

  const admin = createSupabaseAdminClient();
  await admin.auth.admin.deleteUser(id);
  revalidatePath("/admin/users");
}
