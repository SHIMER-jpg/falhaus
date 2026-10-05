import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminGetFhsConfig } from "@/lib/fhs-config/admin";
import { ConfigForm } from "./ConfigForm";

export const metadata = { title: "Configuraciones — Admin" };
export const dynamic = "force-dynamic";

export default async function ConfiguracionesPage() {
  await requireAdmin();
  const config = await adminGetFhsConfig();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Admin · Configuraciones</p>
              <h1 className="display-2 mt-3">Configuración del sitio y cotizador</h1>
              <p className="lede mt-3 max-w-2xl text-ink-muted">
                Editá el precio de referencia por m² y el celular que se muestran
                en el sitio. Las demás variables son internas y alimentan el
                cálculo de impuestos, fletes y precio final.
              </p>
            </div>
            <Link href="/admin" className="btn-secondary">← Volver</Link>
          </div>

          <ConfigForm config={config} />

          <p className="mt-10 text-xs text-ink-subtle">
            Última actualización: {new Date(config.updated_at).toLocaleString("es-AR")}
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
