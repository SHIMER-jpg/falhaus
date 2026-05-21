import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminCard } from "@/components/AdminCard";
import { AuthShell } from "@/components/AuthShell";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/admins";
import { SignInForm } from "@/components/SignInForm";
import { SignOutButton } from "@/components/SignOutButton";

export const metadata = {
  title: "Admin — Falhaus",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AuthShell
        eyebrow="Admin"
        title="Ingresar"
        lede="Acceso restringido al equipo de Falhaus."
        footer={
          <Link href="/forgot-password" className="hover:text-ink transition-colors">
            ¿Olvidaste tu contraseña?
          </Link>
        }
      >
        <SignInForm next="/admin" />
      </AuthShell>
    );
  }

  if (!isAdmin(user)) {
    redirect("/");
  }

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-12">
            <div>
              <p className="eyebrow">Admin</p>
              <h1 className="display-2 mt-3">Hola, Santiago.</h1>
              <p className="lede mt-3">Sesión activa como {user.email}.</p>
            </div>
            <SignOutButton next="/admin" />
          </div>

          <div className="border-t border-line pt-10">
            <h2 className="heading mb-6">Gestión</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AdminCard
                href="/admin/users"
                eyebrow="Usuarios"
                title="Gestión de usuarios"
                description="Creá, editá y asigná roles (client / admin) a los usuarios."
                tilt={-4}
              />
              <AdminCard
                href="/admin/modelos"
                eyebrow="Modelos"
                title="Gestión de modelos"
                description="Editá el catálogo: precios, materiales, imágenes y descripciones."
                tilt={6}
              />
              <AdminCard
                href="/admin/cotizaciones"
                eyebrow="Cotizaciones"
                title="Registros de cotizaciones"
                description="Consultá las cotizaciones enviadas por clientes y su estado."
                tilt={-3}
              />
              <AdminCard
                href="/admin/contactos"
                eyebrow="Contactos"
                title="Últimos contactos"
                description="Formularios enviados desde la home. Marcalos como contactados."
                tilt={5}
              />
              <AdminCard
                href="/admin/configuraciones"
                eyebrow="Configuraciones"
                title="Variables del cotizador"
                description="Impuestos, fletes, gastos bancarios y ganancia por contenedor."
                tilt={4}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
