// Pure cotizador math. Mirrors the FHS spreadsheet step-by-step. Every
// branch and constant comes from the meeting transcript + screenshot. Do
// not change without updating the unit tests in calculate.test.ts.

import type { FhsConfig } from "@/lib/fhs-config/types";

export type CalcItemInput = {
  /** model_items.id */
  item_id: string;
  /** model_items.name — passed through for breakdowns / PDFs. */
  name: string;
  /** selected quantity. 0 means "unselected". */
  qty: number;
  /** unit price for this item in this variant. Caller must look this up. */
  fob_price_usd: number;
};

export type CalcVariantInput = {
  variant_id: string;
  name: string;
  units_per_container: number;
};

export type CalcInputs = {
  variant: CalcVariantInput;
  items: CalcItemInput[];
  config: FhsConfig;
};

export type CalcLineItem = {
  item_id: string;
  name: string;
  qty: number;
  unit_price_usd: number;
  subtotal_usd: number;
};

export type CalcBreakdown = {
  // — Product config (left column of the spreadsheet)
  lines: CalcLineItem[];
  vpu_usd: number;            // "VALOR PER UNIT" / TOTAL FOB
  cant: number;               // unidades por contenedor
  valor_total_usd: number;    // VPU × cant

  // — Tax-base block
  flete_aprox_usd: number;        // declared freight, per container (config)
  seguro_usd: number;             // insurance_pct × (valor_total + flete_aprox)
  base_imponible_usd: number;     // valor_total + flete_aprox + seguro

  // — Tributos
  derechos_usd: number;           // derechos_pct × base_imponible
  tasa_estadistica_usd: number;   // tasa_estadistica_pct × base_imponible
  base_iva_usd: number;           // base_imponible + derechos (+ tasa)
  iva_usd: number;                // iva_pct × base_iva
  iva_adicional_usd: number;      // iva_adicional_pct × base_iva
  ganancias_usd: number;          // ganancias_pct × base_iva
  iibb_usd: number;               // iibb_pct × base_iva
  asim_usd: number;               // flat
  tributos_total_usd: number;     // sum of all tributos

  // — Cost-of-goods landed (right column of the spreadsheet)
  costo_mercaderia_usd: number;   // = valor_total
  flete_contenedor_usd: number;   // real freight
  tributos_aduana_usd: number;    // = tributos_total
  terminal_rojo_usd: number;
  flete_local_usd: number;
  honorarios_despachante_usd: number;
  costo_total_usd: number;        // sum of the above
  costo_por_unidad_usd: number;   // costo_total / cant — "Puesta en ARG"

  // — Margen y precio final
  ganancia_por_unidad_usd: number;  // profit_per_container / cant
  precio_venta_usd: number;         // (costo+ganancia) / (1 - bank_expenses_pct/100)
};

const pct = (v: number) => v / 100;

export function calculateQuote({ variant, items, config }: CalcInputs): CalcBreakdown {
  // VPU = sum of selected item subtotals (qty * unit price)
  const lines: CalcLineItem[] = items
    .filter((it) => it.qty > 0)
    .map((it) => ({
      item_id: it.item_id,
      name: it.name,
      qty: it.qty,
      unit_price_usd: it.fob_price_usd,
      subtotal_usd: it.qty * it.fob_price_usd,
    }));

  const vpu = lines.reduce((acc, l) => acc + l.subtotal_usd, 0);
  const cant = Math.max(1, variant.units_per_container);

  const valor_total = vpu * cant;

  const flete_aprox = config.freight_declared_per_container_usd;
  const seguro = (valor_total + flete_aprox) * pct(config.insurance_pct);
  const base_imponible = valor_total + flete_aprox + seguro;

  const derechos = base_imponible * pct(config.derechos_pct);
  const tasa_estadistica = base_imponible * pct(config.tasa_estadistica_pct);
  const base_iva = base_imponible + derechos + tasa_estadistica;

  const iva = base_iva * pct(config.iva_pct);
  const iva_adicional = base_iva * pct(config.iva_adicional_pct);
  const ganancias = base_iva * pct(config.ganancias_pct);
  const iibb = base_iva * pct(config.iibb_pct);
  const asim = config.asim_flat_usd;

  const tributos_total =
    derechos + tasa_estadistica + iva + iva_adicional + ganancias + iibb + asim;

  const costo_mercaderia = valor_total;
  const flete_contenedor = config.freight_real_per_container_usd;
  const tributos_aduana = tributos_total;
  const terminal_rojo = config.terminal_rojo_usd;
  const flete_local = config.flete_local_usd;
  const despachante = config.honorarios_despachante_usd;

  const costo_total =
    costo_mercaderia +
    flete_contenedor +
    tributos_aduana +
    terminal_rojo +
    flete_local +
    despachante;

  const costo_por_unidad = costo_total / cant;
  const ganancia_por_unidad = config.profit_per_container_usd / cant;

  const bank_factor = 1 - pct(config.bank_expenses_pct);
  if (bank_factor <= 0) {
    throw new Error(
      "Configuración inválida: bank_expenses_pct ≥ 100 produciría división por cero o negativo.",
    );
  }
  const precio_venta = (costo_por_unidad + ganancia_por_unidad) / bank_factor;

  return {
    lines,
    vpu_usd: vpu,
    cant,
    valor_total_usd: valor_total,

    flete_aprox_usd: flete_aprox,
    seguro_usd: seguro,
    base_imponible_usd: base_imponible,

    derechos_usd: derechos,
    tasa_estadistica_usd: tasa_estadistica,
    base_iva_usd: base_iva,
    iva_usd: iva,
    iva_adicional_usd: iva_adicional,
    ganancias_usd: ganancias,
    iibb_usd: iibb,
    asim_usd: asim,
    tributos_total_usd: tributos_total,

    costo_mercaderia_usd: costo_mercaderia,
    flete_contenedor_usd: flete_contenedor,
    tributos_aduana_usd: tributos_aduana,
    terminal_rojo_usd: terminal_rojo,
    flete_local_usd: flete_local,
    honorarios_despachante_usd: despachante,
    costo_total_usd: costo_total,
    costo_por_unidad_usd: costo_por_unidad,

    ganancia_por_unidad_usd: ganancia_por_unidad,
    precio_venta_usd: precio_venta,
  };
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
