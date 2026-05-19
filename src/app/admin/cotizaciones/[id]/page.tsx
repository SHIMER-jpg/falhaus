import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminGetQuoteSession } from "@/lib/quote-sessions/admin";
import { formatUsd } from "@/lib/cotizador/calculate";

export const metadata = { title: "Detalle de cotización — Admin" };
export const dynamic = "force-dynamic";

export default async function QuoteSessionDetailPage(
  props: PageProps<"/admin/cotizaciones/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  const session = await adminGetQuoteSession(id);
  if (!session) notFound();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8 max-w-3xl">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Admin · Cotización</p>
              <h1 className="display-2 mt-3">
                {session.model_name || "Modelo eliminado"}
                {session.variant_name ? ` · ${session.variant_name}` : ""}
              </h1>
              <p className="lede mt-3 text-ink-muted">{session.user_email || "—"}</p>
            </div>
            <Link href="/admin/cotizaciones" className="btn-secondary">← Volver</Link>
          </div>

          <div
            className="border border-line bg-bone p-6"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <p className="eyebrow">Estado</p>
                <p className="text-ink mt-2">
                  {session.closed ? "Cerrada (PDF generado)" : "Abierta"}
                </p>
              </div>
              <div>
                <p className="eyebrow">Total</p>
                <p className="display-3 mt-2">
                  {session.last_total_usd != null
                    ? formatUsd(Number(session.last_total_usd))
                    : "—"}
                </p>
              </div>
              <div>
                <p className="eyebrow">Creada</p>
                <p className="text-ink-muted mt-2">
                  {new Date(session.created_at).toLocaleString("es-AR")}
                </p>
              </div>
              <div>
                <p className="eyebrow">Última actualización</p>
                <p className="text-ink-muted mt-2">
                  {new Date(session.updated_at).toLocaleString("es-AR")}
                </p>
              </div>
              {session.closed_at && (
                <div>
                  <p className="eyebrow">Cerrada</p>
                  <p className="text-ink-muted mt-2">
                    {new Date(session.closed_at).toLocaleString("es-AR")}
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="eyebrow mb-3">Ítems seleccionados</p>
              {session.selected_items.length === 0 ? (
                <p className="text-sm text-ink-muted">Sin ítems registrados.</p>
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {session.selected_items.map((it, i) => (
                    <li
                      key={`${it.name}-${i}`}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="text-ink">{it.name}</span>
                      <span className="text-ink-subtle">
                        {it.qty > 1 ? `×${it.qty}` : "·"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
