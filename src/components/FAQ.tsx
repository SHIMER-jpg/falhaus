import { getPublicSiteConfig } from "@/lib/fhs-config/site";
import type { ReactNode } from "react";
import { FAQItem } from "./FAQItem";

type FAQEntry = { q: string; a: ReactNode };
type FAQGroup = { title: string; items: FAQEntry[] };

const getGroups = (usdPerM2: number): FAQGroup[] => [
  {
    title: "Precios y financiación",
    items: [
      {
        q: "¿Cuál es el precio por m²?",
        a: (
          <p>
            En Falhaus los valores parten desde{" "}
            <strong className="text-ink">USD {usdPerM2.toLocaleString("es-AR")} por m²</strong>, dependiendo
            del modelo y la configuración elegida. No hacemos obra en tu
            terreno: entregamos espacios ya fabricados, listos para habitar. El
            costo final se completa con el traslado y la instalación en
            destino.
          </p>
        ),
      },
      {
        q: "¿Qué opciones de pago existen?",
        a: (
          <p>
            Nuestro sistema es simple: se entrega una seña del 60 % para
            asegurar el precio. El saldo se cancela contra entrega. De esta
            forma accedés a un producto con precio cerrado desde el inicio, sin
            sorpresas.
          </p>
        ),
      },
      {
        q: "¿De qué depende el precio final?",
        a: (
          <>
            <p>El valor total de tu espacio Falhaus se define principalmente por:</p>
            <ul className="faq-list">
              {/* TODO: agregar Mobilenio cuando llegue la copy */}
              <li>El modelo elegido (Nómada, Horizonte, Nova, Refugio o Altavista).</li>
              <li>La superficie y cantidad de ambientes.</li>
              <li>El nivel de terminación o equipamiento (carpinterías, revestimientos, climatización, etc.).</li>
              <li>Los costos logísticos: distancia, accesos y tipo de montaje requerido.</li>
            </ul>
          </>
        ),
      },
    ],
  },
  {
    title: "Beneficios de elegir Falhaus",
    items: [
      {
        q: "¿Cuál es la ventaja de elegir Falhaus frente a una construcción tradicional?",
        a: (
          <p>
            Mientras la obra húmeda está llena de imprevistos, tiempos largos y
            sobrecostos, en Falhaus todo llega listo desde fábrica. Nuestros
            espacios se entregan terminados, con aislación, aberturas y
            terminaciones ya incluidas. Solo se instalan en destino y en
            cuestión de horas están listos para usar. Esto significa precio
            cerrado desde el inicio, cero sorpresas en el camino y tiempos de
            entrega muy inferiores a los de cualquier método tradicional.
          </p>
        ),
      },
      {
        q: "¿Por qué elegir una solución Falhaus?",
        a: (
          <p>
            Porque no ofrecemos metros cuadrados vacíos: entregamos espacios
            listos para vivir, trabajar o emprender. Nuestras unidades se
            adaptan a distintos usos —residenciales, turísticos, comerciales o
            de apoyo— con diseño cuidado, materiales confiables y la
            practicidad de instalarse en menos de un día. Es una alternativa
            rápida, clara y duradera, que evita la incertidumbre y asegura
            resultados concretos.
          </p>
        ),
      },
      {
        q: "¿Qué hace a Falhaus una opción eficiente y responsable?",
        a: (
          <ul className="faq-list">
            <li>Aislación térmica y acústica que mejora el confort y reduce el consumo energético.</li>
            <li>Proceso limpio: sin escombros, sin baños químicos ni ruidos de obra en tu terreno.</li>
            <li>Listo para energías renovables: nuestros modelos pueden complementarse con paneles solares u otras soluciones sustentables.</li>
            <li>Logística simple: menos transporte de materiales, menos desperdicio, menos demoras.</li>
          </ul>
        ),
      },
    ],
  },
  {
    title: "Aspectos técnicos",
    items: [
      {
        q: "¿Qué base necesito para instalar un Falhaus?",
        a: (
          <p>
            No hace falta obra húmeda ni fundaciones complejas. Solo necesitás
            un terreno nivelado o algunos apoyos simples (hormigón o metálicos)
            para que el espacio quede firme y en condiciones. En lugares con
            pendiente o riesgo de inundación, se puede resolver fácilmente con
            columnas elevadas.
          </p>
        ),
      },
      {
        q: "¿Qué incluye el precio?",
        a: (
          <>
            <p>Cada Falhaus llega 100 % terminado desde fábrica. Eso significa:</p>
            <ul className="faq-list">
              <li>Pisos colocados.</li>
              <li>Aislación térmica y acústica.</li>
              <li>Aberturas instaladas.</li>
              <li>Instalación eléctrica y sanitaria resuelta.</li>
            </ul>
            <p>
              Según el modelo, podés tener también baño, cocina u otros
              complementos. Lo importante es que cuando lo instalás, ya queda
              listo para usar desde el primer día.
            </p>
          </>
        ),
      },
      {
        q: "¿En qué se diferencia un Falhaus de un contenedor reciclado?",
        a: (
          <p>
            En todo. Un contenedor reciclado nunca fue pensado para ser
            habitable y no cumple con las normas mínimas de vivienda. Falhaus,
            en cambio, está diseñado desde cero como un espacio habitable,
            cómodo y seguro: con medidas correctas, aislación real y
            terminaciones modernas.
          </p>
        ),
      },
      {
        q: "¿Dónde puedo instalar un Falhaus?",
        a: (
          <p>
            Prácticamente en cualquier lugar del país: ciudad, campo o
            montaña. Solo necesitás un acceso para el traslado y un terreno
            listo donde tu espacio Falhaus pueda desplegarse. Si tu municipio
            pide documentación técnica, te damos todo lo necesario para aprobar
            el proyecto sin complicaciones.
          </p>
        ),
      },
    ],
  },
  {
    title: "Inversión Falhaus",
    items: [
      {
        q: "¿Cómo puedo invertir en soluciones habitacionales Falhaus?",
        a: (
          <p>
            Invertir en Falhaus es abrir la puerta a proyectos que empiezan a
            generar retorno en semanas, no en años. Nuestras unidades se
            entregan listas para instalar, con la ventaja de que no requieren
            obras largas ni estructuras costosas. Esto significa menos capital
            inmovilizado y más velocidad para poner en marcha tu emprendimiento.
            Podés desplegar un espacio Falhaus en cualquier punto del país, en
            terrenos propios o alquilados, con bajo impacto ambiental y una
            flexibilidad que la construcción convencional no puede igualar.
          </p>
        ),
      },
      {
        q: "¿En qué tipo de proyectos me acompañan?",
        a: (
          <>
            <p>
              En Falhaus no solo entregamos espacios: diseñamos junto a vos la
              mejor forma de hacerlos crecer. Nuestro equipo integra dos
              miradas:
            </p>
            <ul className="faq-list">
              <li>
                <strong className="text-ink">Técnica:</strong> arquitectos,
                ingenieros y especialistas que asesoran en diseño, normativa e
                instalación.
              </li>
              <li>
                <strong className="text-ink">De gestión:</strong> planificación
                estratégica, evaluación de inversión y acompañamiento en la
                ejecución.
              </li>
            </ul>
          </>
        ),
      },
    ],
  },
  {
    title: "Mantenimiento y garantía",
    items: [
      {
        q: "¿Los espacios Falhaus requieren mantenimiento especial?",
        a: (
          <p>
            No. Están diseñados con materiales de alta calidad, resistentes al
            uso diario y a las condiciones climáticas. Solo necesitan cuidados
            básicos, como limpieza periódica y revisiones simples de
            instalaciones, igual que cualquier otra vivienda u oficina.
          </p>
        ),
      },
      {
        q: "¿Los productos cuentan con garantía?",
        a: (
          <p>
            Sí. Todos los espacios Falhaus tienen garantía de fábrica y el
            respaldo de nuestro equipo técnico. Esto asegura que, ante cualquier
            eventualidad, tengas soporte y acompañamiento directo para
            resolverlo.
          </p>
        ),
      },
    ],
  },
];

export async function FAQ() {
  const { usdPerM2 } = await getPublicSiteConfig();
  const groups = getGroups(usdPerM2);
  return (
    <section id="faq" className="border-t border-line bg-bone">
      <div className="container-page py-16 sm:py-24">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <p className="eyebrow mb-4">Preguntas frecuentes</p>
            <h2 className="display-2 max-w-2xl">
              Lo que más nos preguntan sobre Falhaus.
            </h2>
          </div>
          <p className="body text-ink-muted max-w-sm lg:text-right">
            Si te queda alguna duda después de leer esto,{" "}
            <a
              href="#contacto"
              className="underline decoration-1 underline-offset-4 hover:text-ink"
            >
              escribinos
            </a>
            .
          </p>
        </div>

        {/* Grouped items — category label on the left, questions on the right */}
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <div
              key={group.title}
              className="grid lg:grid-cols-[1fr_2.5fr] gap-4 lg:gap-16 border-t border-line pt-6"
            >
              <p className="eyebrow lg:sticky lg:top-24 lg:self-start">
                {group.title}
              </p>
              <div>
                {group.items.map((item, i) => (
                  <FAQItem key={i} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
