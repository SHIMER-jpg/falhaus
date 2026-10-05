import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { getPublicSiteConfig } from "@/lib/fhs-config/site";

const NAV = [
  { href: "/",          label: "Inicio" },
  { href: "#modelos",   label: "Modelos" },
  { href: "#nosotros",  label: "Nosotros" },
  { href: "#contacto",  label: "Contacto" },
];

export async function Footer() {
  const { phoneDisplay: PHONE_DISPLAY, phoneWa: PHONE_WA, email: EMAIL } =
    await getPublicSiteConfig();
  return (
    <footer className="border-t border-line bg-bone-soft mt-auto">
      <div className="container-page py-14 sm:py-16">
        {/* Top row: brand + tagline */}
        <div className="grid lg:grid-cols-[2fr_1fr] gap-8 lg:gap-20 pb-10 border-b border-line">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Image
                src="/falhaus/logo-iso.png"
                alt="Falhaus"
                width={36}
                height={44}
                className="brightness-0"
              />
              <Wordmark height={24} />
            </div>
            <p className="display-3 max-w-xl">
              Soluciones modulares con identidad. Espacios listos para vivir,
              trabajar o emprender.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:items-end lg:text-right">
            <p className="eyebrow">Hablemos</p>
            <a
              href={`https://wa.me/${PHONE_WA}`}
              target="_blank"
              rel="noopener noreferrer"
              className="display-3 hover:text-forest transition-colors"
            >
              WhatsApp ↗
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="text-sm text-ink-muted hover:text-ink transition-colors"
            >
              {EMAIL}
            </a>
          </div>
        </div>

        {/* Middle row: contact info columns */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          <div>
            <p className="eyebrow mb-4">Dirección</p>
            <p className="body-sm text-ink leading-relaxed">
              Hipólito Yrigoyen 261<br />
              Martínez, Buenos Aires<br />
              Argentina
            </p>
          </div>
          <div>
            <p className="eyebrow mb-4">Contacto</p>
            <p className="body-sm text-ink leading-relaxed">
              <a
                href={`tel:${PHONE_WA}`}
                className="hover:text-forest transition-colors"
              >
                {PHONE_DISPLAY}
              </a>
              <br />
              <a
                href={`mailto:${EMAIL}`}
                className="hover:text-forest transition-colors"
              >
                {EMAIL}
              </a>
            </p>
          </div>
          <div>
            <p className="eyebrow mb-4">Horario</p>
            <p className="body-sm text-ink leading-relaxed">
              Lun – Vie · 9 a 15 h<br />
              Sábados · 9 a 13 h<br />
              <span className="text-ink-subtle">Siempre con cita previa</span>
            </p>
          </div>
          <div>
            <p className="eyebrow mb-4">Navegar</p>
            <ul className="space-y-2">
              {NAV.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink hover:text-forest transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row: copyright + social */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-line text-xs text-ink-subtle">
          <p>© {new Date().getFullYear()} Falhaus. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <a
              href="https://instagram.com/falhaus"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink transition-colors uppercase tracking-[0.18em]"
            >
              Instagram
            </a>
            <a
              href="https://facebook.com/falhaus"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink transition-colors uppercase tracking-[0.18em]"
            >
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
