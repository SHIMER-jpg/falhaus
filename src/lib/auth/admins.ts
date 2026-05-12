import type { User } from "@supabase/supabase-js";

export const ROLES = ["client", "admin"] as const;
export type Role = (typeof ROLES)[number];

// Bootstrap whitelist: these emails are treated as admin even if their
// app_metadata.role hasn't been set yet. Once role-based admins exist, this
// list can be emptied.
export const ADMIN_EMAILS = ["santiagoalejadiaz@gmail.com"] as const;

export function getRole(user: Pick<User, "app_metadata" | "email"> | null | undefined): Role {
  if (!user) return "client";
  const raw = (user.app_metadata as { role?: unknown } | null)?.role;
  if (raw === "admin") return "admin";
  if (user.email && ADMIN_EMAILS.includes(user.email.toLowerCase() as (typeof ADMIN_EMAILS)[number])) {
    return "admin";
  }
  return "client";
}

export function isAdmin(user: Pick<User, "app_metadata" | "email"> | null | undefined): boolean {
  return getRole(user) === "admin";
}
