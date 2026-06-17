import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactoModelo } from "@/components/ContactoModelo";
import { Footer } from "@/components/Footer";
import { ModeloGallery } from "@/components/ModeloGallery";
import { ModeloMaterials } from "@/components/ModeloMaterials";
import { Navbar } from "@/components/Navbar";
import { getPublicSiteConfig } from "@/lib/fhs-config/site";
import {
  getAdjacentModels,
  getModelDetailBySlug,
} from "@/lib/models";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/modelos/[slug]">) {
  const { slug } = await props.params;
  const detail = await getModelDetailBySlug(slug);
  if (!detail) return {};
  return {
    title: `${detail.name} — Falhaus`,
    description: detail.tagline,
  };
}

export default async function ModeloPage(props: PageProps<"/modelos/[slug]">) {
  const { slug } = await props.params;
  const detail = await getModelDetailBySlug(slug);
  if (!detail) notFound();

  const adjacent = await getAdjacentModels(slug);
  const { usdPerM2 } = await getPublicSiteConfig();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-bone">
        <section>
          <ModeloGallery images={detail.images} modelName={detail.name} />
        </section>

        <section className="container-page pt-12 sm:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-1">
              <p className="eyebrow mb-4">{detail.category || "Modelo"}</p>
              <h1 className="display-1">{detail.name}</h1>
            </div>
            <div className="lg:text-right">
              <p className="eyebrow mb-2">Superficie</p>
              <p className="heading break-words">{detail.area}</p>
            </div>
            <div className="lg:text-right">
              <p className="eyebrow mb-2">Cotización</p>
              <p className="heading mb-3">
                desde USD {usdPerM2.toLocaleString("es-AR")}
                <span className="body-sm text-ink-muted"> / m²</span>
              </p>
              <Link
                href="#contacto-modelo"
                className="btn-secondary inline-block"
              >
                Contactar
              </Link>
            </div>
          </div>
        </section>

        <section className="container-page py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <div>
              <p className="eyebrow mb-5">Descripción</p>
              <p className="body text-ink leading-relaxed max-w-prose whitespace-pre-line">
                {detail.description}
              </p>
              {detail.dimensions && (
                <p className="body-sm mt-6">Dimensiones: {detail.dimensions}</p>
              )}
              {detail.installation && (
                <div className="mt-8">
                  <p className="eyebrow mb-2">Instalación aproximada</p>
                  <p className="body-sm">{detail.installation}</p>
                </div>
              )}
              {detail.uses && detail.uses.length > 0 && (
                <div className="mt-8">
                  <p className="eyebrow mb-2">Usos ideales</p>
                  <ul className="body-sm list-disc pl-5 space-y-1">
                    {detail.uses.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </div>
              )}
              {detail.customization && (
                <div className="mt-8">
                  <p className="eyebrow mb-2">Personalización</p>
                  <p className="body-sm">{detail.customization}</p>
                </div>
              )}
            </div>
            <div>
              <p className="eyebrow mb-5">Detalles técnicos</p>
              <dl>
                {detail.specs.map((s) => (
                  <div
                    key={s.label}
                    className="flex justify-between gap-6 py-4 border-t border-line first:border-t-0"
                  >
                    <dt className="text-ink-muted">{s.label}</dt>
                    <dd className="text-ink text-right max-w-xs">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="container-page pb-16 sm:pb-20">
          <ModeloMaterials items={detail.materials} />
        </section>

        <ContactoModelo modelName={detail.name} />

        {adjacent && (
          <nav
            aria-label="Otros modelos"
            className="container-page py-12 sm:py-16 grid grid-cols-2 gap-4"
          >
            <Link
              href={`/modelos/${adjacent.prev.slug}`}
              className="group flex flex-col gap-1"
            >
              <span className="eyebrow text-ink-subtle">← Anterior</span>
              <span className="display-3 group-hover:text-terracotta transition-colors">
                {adjacent.prev.name}
              </span>
            </Link>
            <Link
              href={`/modelos/${adjacent.next.slug}`}
              className="group flex flex-col gap-1 text-right items-end"
            >
              <span className="eyebrow text-ink-subtle">Siguiente →</span>
              <span className="display-3 group-hover:text-terracotta transition-colors">
                {adjacent.next.name}
              </span>
            </Link>
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}
