import { ArrowRight } from "./ArrowRight";

const ADDRESS = "Hipólito Yrigoyen 261, Martínez, Buenos Aires, Argentina";
const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
const PHONE_DISPLAY = "+54 9 11 4446-0130";
const PHONE_WA = "5491144460130";
const EMAIL = "info@falhaus.com";

export function Contacto() {
  return (
    <section id="contacto" className="border-t border-line bg-bone">
      <div className="container-page py-16 sm:py-24">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <p className="eyebrow mb-4">Contacto</p>
            <h2 className="display-2 max-w-2xl">Pasá por el showroom.</h2>
          </div>
          <p className="body text-ink-muted max-w-sm lg:text-right">
            Coordiná una visita y conocé los modelos en persona.
          </p>
        </div>

        {/* Map + showroom card */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 lg:gap-10 items-stretch">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[420px] overflow-hidden border border-line">
            <iframe
              src={MAP_SRC}
              title="Mapa Falhaus showroom"
              loading="lazy"
              className="absolute inset-0 w-full h-full"
              style={{ border: 0 }}
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="flex flex-col justify-between gap-8 bg-bone-soft border border-line p-8 lg:p-10">
            <div className="space-y-6">
              <div>
                <p className="eyebrow mb-3">Showroom</p>
                <p className="font-display text-2xl text-ink leading-snug">
                  Hipólito Yrigoyen 261<br />
                  Martínez, Buenos Aires
                </p>
              </div>
              <div className="space-y-1 text-sm text-ink-muted">
                <p>Lun – Vie · 9 a 18 h</p>
                <p>Sábados · 10 a 13 h</p>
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
            </div>

            <a
              href={`https://wa.me/${PHONE_WA}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary self-start"
            >
              Quiero mi presupuesto
              <ArrowRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
