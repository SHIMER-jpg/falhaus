import { ArrowRight } from "./ArrowRight";
import { ContactoForm } from "./ContactoForm";
import { adminListContactModelOptions } from "@/lib/contact-submissions/admin";
import { getPublicSiteConfig } from "@/lib/fhs-config/site";

const ADDRESS = "Hipólito Yrigoyen 261, Martínez, Buenos Aires, Argentina";
const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

export async function Contacto() {
  const [models, site] = await Promise.all([
    adminListContactModelOptions(),
    getPublicSiteConfig(),
  ]);
  const { phoneDisplay: PHONE_DISPLAY, phoneWa: PHONE_WA, email: EMAIL } = site;
  return (
    <section id="contacto" className="border-t border-line bg-bone">
      <div className="container-page py-16 sm:py-24">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <p className="eyebrow mb-4">Contacto</p>
            <h2 className="display-2 max-w-2xl">Cotizá ahora tu espacio.</h2>
          </div>
          <p className="body text-ink-muted max-w-sm lg:text-right">
            Dejanos tus datos o pasá por el showroom — coordinamos visita y te
            armamos una cotización.
          </p>
        </div>

        {/* Form + showroom card */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 lg:gap-10 items-start">
          <div className="border border-line bg-bone-soft p-6 sm:p-8 lg:p-10">
            <p className="eyebrow mb-3">Pedí tu cotización</p>
            <h3 className="font-display text-2xl text-ink mb-6 leading-snug">
              Contanos un poco sobre tu proyecto.
            </h3>
            <ContactoForm models={models} />
          </div>

          <div className="flex flex-col gap-6">
            <div className="relative aspect-[4/3] overflow-hidden border border-line">
              <iframe
                src={MAP_SRC}
                title="Mapa Falhaus showroom"
                loading="lazy"
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="bg-bone-soft border border-line p-6 lg:p-8 space-y-6">
              <div>
                <p className="eyebrow mb-3">Showroom</p>
                <p className="font-display text-xl text-ink leading-snug">
                  Hipólito Yrigoyen 261<br />
                  Martínez, Buenos Aires
                </p>
              </div>
              <div className="space-y-1 text-sm text-ink-muted">
                <p>Lun – Vie · 9 a 18 h</p>
                <p>Sábados · 9 a 15 h</p>
                <p className="text-ink-subtle">Siempre con cita previa</p>
              </div>
              <div className="space-y-1 text-sm text-ink pt-4 border-t border-line">
                <p>
                  <a
                    href={`https://wa.me/${PHONE_WA}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-forest transition-colors"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="hover:text-forest transition-colors"
                  >
                    {EMAIL}
                  </a>
                </p>
              </div>
              <a
                href={`https://wa.me/${PHONE_WA}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary self-start"
              >
                WhatsApp
                <ArrowRight />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
