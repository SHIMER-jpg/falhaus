import Image from "next/image";
import { ArrowRight } from "./ArrowRight";
import { HeroSplit } from "./HeroSplit";

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] flex items-end overflow-hidden bg-ink">
      {/* Image layer */}
      <div className="absolute inset-0">
        {/* Mobile base: modular house (no split overlay on mobile) */}
        <Image
          src="/hero.png"
          alt="Casa modular Falhaus Horizonte"
          fill
          priority
          sizes="100vw"
          className="object-cover lg:hidden"
        />

        {/* Desktop base: old (gray) house — zoomed out, with darkening overlay.
            Modular split overlay sits above and isn't darkened. */}
        <Image
          src="/falhaus/hero-old.jpg"
          alt="Construcción tradicional"
          fill
          priority
          sizes="100vw"
          className="hidden lg:block object-cover grayscale scale-110 translate-y-[-8%]"
        />
        <div className="hidden lg:block absolute inset-0 bg-ink/40 pointer-events-none" />

        {/* Desktop-only split-view overlay (modular, follows cursor) */}
        <div className="hidden lg:block absolute inset-0">
          <HeroSplit />
        </div>

        {/* Gradient for headline legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/40 pointer-events-none" />
      </div>

      {/* Content — left side; hovering it sweeps the divider left and reveals modular */}
      <div className="relative container-page pt-32 pb-16 sm:pb-24 lg:pb-32 text-bone pointer-events-none">
        <div className="pointer-events-auto">
          <h1 className="display-1 text-bone max-w-4xl">
            Casas modulares listas para vivir, trabajar o emprender.
          </h1>
          <p className="lede mt-6 max-w-xl text-bone/85">
            Diseño, fabricación e instalación de espacios modulares con precio
            claro, entrega rápida y acompañamiento técnico.
          </p>
          <div className="on-dark mt-10 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <a href="#contacto" className="btn-primary">
              Contactar
              <ArrowRight />
            </a>
            <a href="#modelos" className="btn-secondary">
              Ver modelos
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
