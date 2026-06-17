export type FhsConfig = {
  id: 1;
  usd_per_m2: number;
  cellphone: string;
  profit_per_container_usd: number;
  bank_expenses_pct: number;
  freight_declared_per_container_usd: number;
  freight_real_per_container_usd: number;
  insurance_pct: number;
  derechos_pct: number;
  tasa_estadistica_pct: number;
  iva_pct: number;
  iva_adicional_pct: number;
  ganancias_pct: number;
  iibb_pct: number;
  asim_flat_usd: number;
  terminal_rojo_usd: number;
  flete_local_usd: number;
  honorarios_despachante_usd: number;
  updated_by: string | null;
  updated_at: string;
};

export type FhsConfigInput = Omit<FhsConfig, "id" | "updated_by" | "updated_at">;

export const FHS_CONFIG_FIELDS: ReadonlyArray<{
  key: keyof FhsConfigInput;
  label: string;
  type: "number" | "text";
  unit?: "USD" | "%";
  help?: string;
  group: "Sitio web" | "Ganancia" | "Flete" | "Impuestos" | "Cargos fijos";
}> = [
    // Sitio web — valores públicos mostrados en el sitio
    { key: "usd_per_m2", label: "Precio de referencia por m²", type: "number", unit: "USD", group: "Sitio web", help: "Se muestra como «desde USD …/m²» en la sección de modelos." },
    { key: "cellphone", label: "Celular / WhatsApp", type: "text", group: "Sitio web", help: "Número público. Arma los links de WhatsApp y llamada. Ej: +54 9 11 2345-0507" },

    // Ganancia / margen
    { key: "profit_per_container_usd", label: "Ganancia por contenedor", type: "number", unit: "USD", group: "Ganancia", help: "Margen objetivo por contenedor. Se divide por unidades/contenedor de la variante." },
    { key: "bank_expenses_pct", label: "Gastos bancarios", type: "number", unit: "%", group: "Ganancia", help: "% combinado IIBB + débitos/créditos. Se aplica al final del precio de venta." },

    // Flete
    { key: "freight_declared_per_container_usd", label: "Flete aprox (declarado, por contenedor)", type: "number", unit: "USD", group: "Flete", help: "Lo que se declara a la aduana. Suele ser ≈ la mitad del flete real." },
    { key: "freight_real_per_container_usd", label: "Flete contenedor (real)", type: "number", unit: "USD", group: "Flete", help: "Lo que se paga efectivamente por contenedor." },

    // Impuestos
    { key: "insurance_pct", label: "Seguro", type: "number", unit: "%", group: "Impuestos", help: "% sobre el valor de mercadería." },
    { key: "derechos_pct", label: "Derechos", type: "number", unit: "%", group: "Impuestos", help: "% sobre la base imponible." },
    { key: "tasa_estadistica_pct", label: "Tasa estadística", type: "number", unit: "%", group: "Impuestos" },
    { key: "iva_pct", label: "IVA", type: "number", unit: "%", group: "Impuestos" },
    { key: "iva_adicional_pct", label: "IVA adicional", type: "number", unit: "%", group: "Impuestos" },
    { key: "ganancias_pct", label: "Ganancias", type: "number", unit: "%", group: "Impuestos" },
    { key: "iibb_pct", label: "IIBB", type: "number", unit: "%", group: "Impuestos" },

    // Cargos fijos
    { key: "asim_flat_usd", label: "ASIM (fijo por contenedor)", type: "number", unit: "USD", group: "Cargos fijos" },
    { key: "terminal_rojo_usd", label: "Terminal rojo", type: "number", unit: "USD", group: "Cargos fijos" },
    { key: "flete_local_usd", label: "Flete local", type: "number", unit: "USD", group: "Cargos fijos" },
    { key: "honorarios_despachante_usd", label: "Honorarios despachante", type: "number", unit: "USD", group: "Cargos fijos" },
  ];
