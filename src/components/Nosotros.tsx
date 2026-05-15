import Image from "next/image";

const QUALITIES: { title: string; caption: string; icon: React.ReactNode }[] = [
  {
    title: "Accesibilidad",
    caption: "Precio final pactado desde el minuto cero.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" aria-hidden>
        <rect x="3" y="8" width="26" height="16" />
        <circle cx="16" cy="16" r="4" />
        <path d="M7 8v16M25 8v16" />
      </svg>
    ),
  },
  {
    title: "Versatilidad",
    caption: "Un módulo, infinitos usos.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" aria-hidden>
        <path d="M16 4 4 11l12 7 12-7-12-7Z" />
        <path d="M4 17l12 7 12-7M4 23l12 7 12-7" />
      </svg>
    ),
  },
  {
    title: "Rapidez",
    caption: "Instalación en menos de 24 horas.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" strokeLinejoin="miter" aria-hidden>
        <path d="M18 3 6 19h8l-2 10 12-16h-8l2-10Z" />
      </svg>
    ),
  },
  {
    title: "Calidad",
    caption: "Materiales con altos estándares.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" aria-hidden>
        <circle cx="16" cy="13" r="8" />
        <path d="M11 19l-2 10 7-4 7 4-2-10" />
      </svg>
    ),
  },
];

export function Nosotros() {
  return (
    <section
      id="nosotros"
      className="relative isolate overflow-hidden bg-ink text-bone"
    >
      {/* Backdrop image + dark overlay */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/altavista/altavista-hero.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/80 to-ink/95" />
      </div>

      <div className="container-page py-16 sm:py-24">
        {/* Eyebrow */}
        <p className="eyebrow text-bone/60 mb-8 sm:mb-12">Nosotros</p>

        {/* Editorial blocks — heading left, body right; stacked rows */}
        <div className="space-y-10 sm:space-y-14">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-6 lg:gap-20">
            <h2 className="display-2 max-w-md text-bone">
              Falhaus: soluciones habitacionales modulares industrializadas.
            </h2>
            <p className="body-lg text-bone/75 max-w-xl">
              Falhaus es una empresa argentina dedicada al desarrollo de
              soluciones habitacionales modulares industrializadas. Diseñamos,
              proveemos e implementamos módulos habitables y funcionales,
              fabricados bajo procesos controlados, con alto grado de
              terminación y tiempos mucho menores que los de una obra
              tradicional.
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_1fr] gap-6 lg:gap-20">
            <h2 className="display-2 max-w-md text-bone">
              Un sistema constructivo modular: orden, plazos y previsibilidad.
            </h2>
            <p className="body-lg text-bone/75 max-w-xl">
              A diferencia de otros sistemas constructivos, gran parte del
              proceso se realiza en fábrica, bajo estándares definidos. Esto
              permite reducir tiempos, ordenar costos, minimizar imprevistos,
              generar menos intervención en el terreno y acelerar la puesta en
              funcionamiento del espacio. Nuestro sistema se basa en módulos
              prefabricados de estructura metálica liviana, transportables,
              adaptables y combinables entre sí. Viviendas, oficinas, turismo,
              comercio o proyectos institucionales:{" "}
              <strong className="text-bone font-medium">
                en Falhaus creamos espacios reales para decisiones reales
              </strong>
              .
            </p>
          </div>
        </div>

        {/* Qualities */}
        <div className="mt-12 sm:mt-16 border-t border-bone/15 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6">
          {QUALITIES.map((q) => (
            <div key={q.title} className="flex flex-col">
              <div className="w-7 h-7 mb-3 text-bone/85">{q.icon}</div>
              <p className="font-display text-xl text-bone leading-snug">
                {q.title}
              </p>
              <p className="text-sm text-bone/65 leading-relaxed mt-1.5 max-w-[14rem]">
                {q.caption}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
