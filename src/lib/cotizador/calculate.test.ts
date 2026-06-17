// Run with: node --test --experimental-strip-types --import ./test-setup.mjs src/lib/cotizador/calculate.test.ts
//
// The golden case is the Nómada 36m² configuration in the FHS spreadsheet
// screenshot (committed as `fallhaus calculator.png` in the repo root).
// All intermediate values come from that screenshot; if any of them
// changes, the meeting transcript + screenshot are the source of truth.

import { strict as assert } from "node:assert";
import { test } from "node:test";
import { calculateQuote } from "./calculate.ts";
import type { FhsConfig } from "../fhs-config/types.ts";

const CONFIG: FhsConfig = {
  id: 1,
  usd_per_m2:                         710,
  cellphone:                          "+54 9 11 2345-0507",
  profit_per_container_usd:           8000,
  bank_expenses_pct:                  6.5,
  freight_declared_per_container_usd: 1700,
  freight_real_per_container_usd:     3400,
  insurance_pct:                      0.5,
  derechos_pct:                       12.6,
  tasa_estadistica_pct:               0,
  iva_pct:                            10.5,
  iva_adicional_pct:                  10,
  ganancias_pct:                      6,
  iibb_pct:                           3,
  asim_flat_usd:                      10,
  terminal_rojo_usd:                  4000,
  flete_local_usd:                    400,
  honorarios_despachante_usd:         550,
  updated_by: null,
  updated_at: "2026-05-19T00:00:00Z",
};

// "Default" Nómada 36m² selection from the screenshot (items with a check):
//   BASE 5500, 2 HABITACIONES 270, PISO SPC 400, CONEXIONES ELÉCTRICAS 200,
//   BAÑO 720, COCINA 400, TERMOTANQUE 130, ANAFE ELÉCTRICO 110,
//   INODORO INTELIGENTE 230  →  VPU = 7960
const NOMADA_36_DEFAULT_ITEMS = [
  { item_id: "base",     name: "BASE",                   qty: 1, fob_price_usd: 5500 },
  { item_id: "hab2",     name: "2 HABITACIONES",         qty: 1, fob_price_usd: 270 },
  { item_id: "piso_spc", name: "PISO SPC",               qty: 1, fob_price_usd: 400 },
  { item_id: "elec",     name: "CONEXIONES ELÉCTRICAS",  qty: 1, fob_price_usd: 200 },
  { item_id: "bano",     name: "BAÑO",                   qty: 1, fob_price_usd: 720 },
  { item_id: "cocina",   name: "COCINA",                 qty: 1, fob_price_usd: 400 },
  { item_id: "termo",    name: "TERMOTANQUE",            qty: 1, fob_price_usd: 130 },
  { item_id: "anafe",    name: "ANAFE ELÉCTRICO",        qty: 1, fob_price_usd: 110 },
  { item_id: "inodoro",  name: "INODORO INTELIGENTE",    qty: 1, fob_price_usd: 230 },
];

const VARIANT_36 = { variant_id: "v36", name: "36m²", units_per_container: 2 };

function approx(actual: number, expected: number, tol = 0.01) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `expected ≈ ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`,
  );
}

test("Nómada 36m² default selection reproduces the spreadsheet exactly", () => {
  const r = calculateQuote({
    variant: VARIANT_36,
    items: NOMADA_36_DEFAULT_ITEMS,
    config: CONFIG,
  });

  approx(r.vpu_usd,                7960.00);
  approx(r.valor_total_usd,        15920.00);
  approx(r.flete_aprox_usd,        1700.00);
  approx(r.seguro_usd,             88.10);
  approx(r.base_imponible_usd,     17708.10);

  approx(r.derechos_usd,           2231.22);
  assert.equal(r.tasa_estadistica_usd, 0);
  approx(r.base_iva_usd,           19939.32);
  approx(r.iva_usd,                2093.63);
  approx(r.iva_adicional_usd,      1993.93);
  approx(r.ganancias_usd,          1196.36);
  approx(r.iibb_usd,               598.18);
  assert.equal(r.asim_usd,         10);
  approx(r.tributos_total_usd,     8123.32);

  approx(r.costo_mercaderia_usd,   15920.00);
  approx(r.flete_contenedor_usd,   3400.00);
  approx(r.tributos_aduana_usd,    8123.32);
  approx(r.terminal_rojo_usd,      4000.00);
  approx(r.flete_local_usd,        400.00);
  approx(r.honorarios_despachante_usd, 550.00);
  approx(r.costo_total_usd,        32393.32);
  approx(r.costo_por_unidad_usd,   16196.66);

  approx(r.ganancia_por_unidad_usd, 4000.00);
  approx(r.precio_venta_usd,        21600.71);
});

test("zero VPU still produces a valid breakdown (no NaN/Infinity)", () => {
  const r = calculateQuote({
    variant: VARIANT_36,
    items: [],
    config: CONFIG,
  });
  assert.equal(r.vpu_usd, 0);
  assert.ok(Number.isFinite(r.precio_venta_usd));
  // Fixed container-level costs (tributos calculados sobre flete+seguro,
  // más terminal/local/despachante) all flow through.
  assert.ok(r.precio_venta_usd > 0);
});

test("variant with units_per_container=1 doubles the per-unit cost vs cant=2", () => {
  const items = NOMADA_36_DEFAULT_ITEMS;
  const r2 = calculateQuote({ variant: { ...VARIANT_36, units_per_container: 2 }, items, config: CONFIG });
  const r1 = calculateQuote({ variant: { ...VARIANT_36, units_per_container: 1 }, items, config: CONFIG });

  // With cant=1, costo_total is lower (only 1× mercadería) but costo_por_unidad
  // is much higher because fixed per-container costs aren't amortized.
  assert.ok(r1.costo_por_unidad_usd > r2.costo_por_unidad_usd);
  // Ganancia/unit also doubles relative to cant=2 (profit is fixed per-container).
  approx(r1.ganancia_por_unidad_usd, 2 * r2.ganancia_por_unidad_usd, 0.001);
});

test("bank_expenses_pct ≥ 100 throws (avoid div-by-zero / negative)", () => {
  assert.throws(
    () =>
      calculateQuote({
        variant: VARIANT_36,
        items: NOMADA_36_DEFAULT_ITEMS,
        config: { ...CONFIG, bank_expenses_pct: 100 },
      }),
    /bank_expenses_pct/,
  );
});

test("qty > 1 multiplies the line subtotal", () => {
  const r = calculateQuote({
    variant: VARIANT_36,
    items: [{ item_id: "rooms", name: "HABITACIONES", qty: 3, fob_price_usd: 135 }],
    config: CONFIG,
  });
  approx(r.vpu_usd, 3 * 135);
});
