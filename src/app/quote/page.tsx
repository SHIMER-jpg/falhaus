import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SignInForm } from "@/components/SignInForm";
import { SignOutButton } from "@/components/SignOutButton";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { listQuoteModels } from "@/lib/cotizador/data";
import { QuoteClient } from "./QuoteClient";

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

  const models = await listQuoteModels();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Cotizar</p>
              <h1 className="display-2 mt-3">Armá tu cotización</h1>
              <p className="lede mt-3 text-ink-muted">
                Elegí modelo, variante y los ítems que necesitás. El precio
                final ya incluye impuestos y logística.
              </p>
            </div>
            <SignOutButton next="/" />
          </div>

          <QuoteClient models={models} userEmail={user.email ?? ""} />
        </div>
      </main>
      <Footer />
    </>
  );
}
