import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata = { title: "Cotizaciones — Admin" };
export const dynamic = "force-dynamic";

export default async function CotizacionesAdminPage() {
  await requireAdmin();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <p className="eyebrow">Admin · Cotizaciones</p>
          <h1 className="display-2 mt-3">Registros de cotizaciones</h1>
          <p className="lede mt-3 max-w-2xl">
            Próximamente: listado de cotizaciones enviadas por clientes con
            estado, cliente, modelo y monto.
          </p>

          <div className="mt-10 border border-dashed border-line bg-bone-soft p-10 text-center text-ink-muted" style={{ borderRadius: "var(--radius-md)" }}>
            Esta sección está en construcción.
          </div>

          <p className="mt-10">
            <Link href="/admin" className="btn-secondary">← Volver al panel</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
