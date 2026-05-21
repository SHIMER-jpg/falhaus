import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminListContactSubmissions } from "@/lib/contact-submissions/admin";
import { CONTACT_USE_LABEL } from "@/lib/contact-submissions/types";
import { MarkContactedButton } from "@/components/MarkContactedButton";

export const metadata = { title: "Contactos — Admin" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

export default async function ContactosAdminPage(
  props: PageProps<"/admin/contactos">,
) {
  await requireAdmin();
  const searchParams = await props.searchParams;
  const pageParam = Array.isArray(searchParams.page)
    ? searchParams.page[0]
    : searchParams.page;
  const parsedPage = Number.parseInt(pageParam ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const { rows, total } = await adminListContactSubmissions({ page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rangeStart = total === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, total);

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Admin · Contactos</p>
              <h1 className="display-2 mt-3">Últimos contactos</h1>
              <p className="lede mt-3 text-ink-muted max-w-2xl">
                Cada vez que alguien envía el formulario de la home cae acá.
                Marcalo como <strong>contactado</strong> una vez que te pusiste
                en contacto.
              </p>
            </div>
            <Link href="/admin" className="btn-secondary">← Volver</Link>
          </div>

          <div
            className="border border-line bg-bone overflow-x-auto"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <table className="w-full text-sm">
              <thead className="bg-bone-soft text-ink-muted">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium">Mail</th>
                  <th className="text-left px-4 py-3 font-medium">Teléfono</th>
                  <th className="text-left px-4 py-3 font-medium">Uso</th>
                  <th className="text-left px-4 py-3 font-medium">Recibido</th>
                  <th className="text-left px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="px-4 py-3 text-ink">{r.name}</td>
                    <td className="px-4 py-3 text-ink">
                      <a href={`mailto:${r.email}`} className="hover:text-forest underline-offset-4 hover:underline">
                        {r.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      <a href={`tel:${r.phone}`} className="hover:text-forest">
                        {r.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {CONTACT_USE_LABEL[r.use_case] ?? r.use_case}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {new Date(r.created_at).toLocaleString("es-AR")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill contacted={r.contacted} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <MarkContactedButton id={r.id} contacted={r.contacted} />
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                      Aún no hay contactos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {total > 0 && (
            <div className="mt-4 flex items-center justify-between gap-4 text-sm text-ink-muted">
              <p>
                Mostrando <span className="text-ink">{rangeStart}</span>–
                <span className="text-ink">{rangeEnd}</span> de{" "}
                <span className="text-ink">{total}</span>
              </p>
              <div className="flex items-center gap-2">
                {currentPage > 1 ? (
                  <Link href={`/admin/contactos?page=${currentPage - 1}`} className="btn-secondary">
                    ← Anterior
                  </Link>
                ) : (
                  <span className="btn-secondary opacity-40 pointer-events-none">← Anterior</span>
                )}
                <span className="px-2">
                  Página <span className="text-ink">{currentPage}</span> de{" "}
                  <span className="text-ink">{totalPages}</span>
                </span>
                {currentPage < totalPages ? (
                  <Link href={`/admin/contactos?page=${currentPage + 1}`} className="btn-secondary">
                    Siguiente →
                  </Link>
                ) : (
                  <span className="btn-secondary opacity-40 pointer-events-none">Siguiente →</span>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function StatusPill({ contacted }: { contacted: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 text-xs uppercase tracking-[0.14em]",
        contacted ? "bg-forest text-bone" : "bg-sand text-ink",
      ].join(" ")}
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {contacted ? "Contactado" : "Pendiente"}
    </span>
  );
}
