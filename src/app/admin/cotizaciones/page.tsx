import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminListQuoteSessions } from "@/lib/quote-sessions/admin";
import { formatUsd } from "@/lib/cotizador/calculate";
import { getSiteOrigin } from "@/lib/site-url";
import { ResellerLinkCard } from "@/components/ResellerLinkCard";

export const metadata = { title: "Cotizaciones — Admin" };
export const dynamic = "force-dynamic";

export default async function CotizacionesAdminPage() {
  await requireAdmin();
  const [sessions, origin] = await Promise.all([
    adminListQuoteSessions(),
    getSiteOrigin(),
  ]);
  const quoteUrl = origin ? `${origin}/quote` : "/quote";

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Admin · Cotizaciones</p>
              <h1 className="display-2 mt-3">Registro de cotizaciones</h1>
              <p className="lede mt-3 text-ink-muted max-w-2xl">
                Cada sesión del cotizador se registra acá. Las{" "}
                <strong>cerradas</strong> son cotizaciones donde el usuario
                generó el PDF; las <strong>abiertas</strong> son cotizadores
                armados pero no terminados.
              </p>
            </div>
            <Link href="/admin" className="btn-secondary">← Volver</Link>
          </div>

          <div className="mb-8">
            <ResellerLinkCard quoteUrl={quoteUrl} />
          </div>

          <div
            className="border border-line bg-bone overflow-x-auto"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <table className="w-full text-sm">
              <thead className="bg-bone-soft text-ink-muted">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Modelo</th>
                  <th className="text-left px-4 py-3 font-medium">Variante</th>
                  <th className="text-right px-4 py-3 font-medium">Total</th>
                  <th className="text-left px-4 py-3 font-medium">Estado</th>
                  <th className="text-left px-4 py-3 font-medium">Actualizada</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-t border-line">
                    <td className="px-4 py-3 text-ink">{s.user_email || "—"}</td>
                    <td className="px-4 py-3 text-ink">{s.model_name || "—"}</td>
                    <td className="px-4 py-3 text-ink-muted">{s.variant_name || "—"}</td>
                    <td className="px-4 py-3 text-right text-ink">
                      {s.last_total_usd != null ? formatUsd(Number(s.last_total_usd)) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill closed={s.closed} />
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {new Date(s.updated_at).toLocaleString("es-AR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/cotizaciones/${s.id}`}
                        className="text-ink underline-offset-4 hover:underline"
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                      Aún no hay cotizaciones registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function StatusPill({ closed }: { closed: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 text-xs uppercase tracking-[0.14em]",
        closed ? "bg-forest text-bone" : "bg-sand text-ink",
      ].join(" ")}
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {closed ? "Cerrada (PDF)" : "Abierta"}
    </span>
  );
}
