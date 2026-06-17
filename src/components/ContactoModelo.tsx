import { ArrowRight } from "./ArrowRight";
import { getPublicSiteConfig } from "@/lib/fhs-config/site";

export async function ContactoModelo({ modelName }: { modelName: string }) {
  const { phoneDisplay: PHONE_DISPLAY, phoneWa: PHONE_WA, email: EMAIL } =
    await getPublicSiteConfig();
  const msg = `Hola Falhaus, me interesa cotizar el modelo ${modelName}.`;
  const waUrl = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`;
  const mailUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(
    `Consulta sobre ${modelName}`,
  )}&body=${encodeURIComponent(msg)}`;

  return (
    <section
      id="contacto-modelo"
      className="container-page pb-12 sm:pb-16"
      aria-labelledby="contacto-modelo-title"
    >
      <div
        className="border border-line bg-bone-soft p-8 sm:p-10 lg:p-12 grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-12 items-end"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <div>
          <p className="eyebrow mb-4">¿Te interesa este modelo?</p>
          <h2 id="contacto-modelo-title" className="display-3 mb-3">
            Contactanos por {modelName}.
          </h2>
          <p className="body-sm text-ink-muted max-w-md">
            Coordinamos una visita al showroom o te respondemos por
            WhatsApp / mail. Te enviamos opciones, precios y plazos.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            WhatsApp
            <ArrowRight />
          </a>
          <a
            href={mailUrl}
            className="btn-secondary"
          >
            {EMAIL}
          </a>
          <a
            href={`tel:${PHONE_WA}`}
            className="text-sm text-ink-muted hover:text-ink transition-colors lg:text-right"
          >
            {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </section>
  );
}
