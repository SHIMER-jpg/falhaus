import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SignInForm } from "@/components/SignInForm";
import { SignOutButton } from "@/components/SignOutButton";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getRole } from "@/lib/auth/admins";

export const metadata = { title: "Cotizar — Falhaus" };
export const dynamic = "force-dynamic";

export default async function QuotePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AuthShell
        eyebrow="Cotizar"
        title="Ingresá a tu cuenta"
        lede="Iniciá sesión para acceder a tu espacio de cotizaciones."
        footer={
          <Link href="/forgot-password" className="hover:text-ink transition-colors">
            ¿Olvidaste tu contraseña?
          </Link>
        }
      >
        <SignInForm next="/quote" />
      </AuthShell>
    );
  }

  const role = getRole(user);

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-12">
            <div>
              <p className="eyebrow">Cotizar</p>
              <h1 className="display-2 mt-3">Tu espacio de cotizaciones</h1>
              <p className="lede mt-3">
                Sesión activa como {user.email} · rol <span className="text-ink">{role}</span>.
              </p>
            </div>
            <SignOutButton next="/" />
          </div>

          <div className="border-t border-line pt-10">
            <p className="body-sm">
              Próximamente: armá tu cotización seleccionando modelo, materiales y plazos.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
