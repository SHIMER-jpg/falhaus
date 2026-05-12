import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { getRole } from "@/lib/auth/admins";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { UsersClient, type UserRow } from "./UsersClient";

export const metadata = { title: "Usuarios — Admin" };
export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const current = await requireAdmin();

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 200 });

  const users: UserRow[] = (data?.users ?? []).map((u) => ({
    id: u.id,
    email: u.email ?? "",
    role: getRole(u),
    created_at: u.created_at,
  }));

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          {error && (
            <p className="text-sm text-terracotta mb-6">
              Error cargando usuarios: {error.message}
            </p>
          )}

          <UsersClient users={users} currentId={current.id} />

          <p className="mt-6">
            <Link href="/admin" className="btn-secondary">
              ← Volver al panel
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
