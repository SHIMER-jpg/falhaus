"use client";

import { useMemo, useState, useTransition } from "react";
import { calculateQuote, formatUsd } from "@/lib/cotizador/calculate";
import type {
  QuoteModelData,
  QuoteModelSummary,
} from "@/lib/cotizador/data";
import { loadModelDataAction } from "./actions";
import { downloadQuotePdf } from "./pdf-client";

type QtyMap = Record<string, number>; // item_id → qty

function priceMap(data: QuoteModelData, variantId: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of data.prices) {
    if (p.variant_id === variantId) m.set(p.item_id, Number(p.fob_price_usd));
  }
  return m;
}

function initialQtyMap(data: QuoteModelData, variantId: string): QtyMap {
  const prices = priceMap(data, variantId);
  const q: QtyMap = {};
  for (const item of data.items) {
    // Only include items that are offered on this variant (have a price).
    if (!prices.has(item.id)) continue;
    q[item.id] = item.is_mandatory ? Math.max(item.default_qty, item.min_qty || 1) : item.default_qty;
  }
  return q;
}

export function QuoteClient({
  models,
  userEmail,
}: {
  models: QuoteModelSummary[];
  userEmail: string;
}) {
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [data, setData] = useState<QuoteModelData | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [qtys, setQtys] = useState<QtyMap>({});
  const [loading, startLoad] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function pickModel(id: string) {
    setSelectedModelId(id);
    setError(null);
    if (!id) {
      setData(null);
      setSelectedVariantId("");
      setQtys({});
      return;
    }
    startLoad(async () => {
      const res = await loadModelDataAction(id);
      if (!res.ok) {
        setError(res.error);
        setData(null);
        return;
      }
      setData(res.data);
      const firstVariant = res.data.variants[0]?.id ?? "";
      setSelectedVariantId(firstVariant);
      setQtys(firstVariant ? initialQtyMap(res.data, firstVariant) : {});
    });
  }

  function pickVariant(variantId: string) {
    if (!data) return;
    setSelectedVariantId(variantId);
    setQtys(initialQtyMap(data, variantId));
  }

  function changeQty(itemId: string, delta: number) {
    if (!data) return;
    const item = data.items.find((it) => it.id === itemId);
    if (!item) return;
    if (item.is_mandatory && item.max_qty <= item.min_qty) return; // locked
    const current = qtys[itemId] ?? 0;
    const next = Math.max(
      item.is_mandatory ? Math.max(item.min_qty, 1) : item.min_qty,
      Math.min(item.max_qty, current + delta),
    );
    setQtys((cur) => ({ ...cur, [itemId]: next }));
  }

  // Live calculation (pure, no network)
  const selectedVariant = useMemo(
    () => data?.variants.find((v) => v.id === selectedVariantId) ?? null,
    [data, selectedVariantId],
  );

  const calc = useMemo(() => {
    if (!data || !selectedVariant) return null;
    const prices = priceMap(data, selectedVariant.id);
    const items = data.items
      .filter((it) => prices.has(it.id))
      .map((it) => ({
        item_id: it.id,
        name: it.name,
        qty: qtys[it.id] ?? 0,
        fob_price_usd: prices.get(it.id) ?? 0,
      }));
    return calculateQuote({
      variant: {
        variant_id: selectedVariant.id,
        name: selectedVariant.name,
        units_per_container: selectedVariant.units_per_container,
      },
      items,
      config: data.config,
    });
  }, [data, selectedVariant, qtys]);

  const visibleItems = useMemo(() => {
    if (!data || !selectedVariantId) return [];
    const prices = priceMap(data, selectedVariantId);
    return data.items.filter((it) => prices.has(it.id));
  }, [data, selectedVariantId]);

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-8">
      <div className="space-y-8">
        <section
          className="border border-line bg-bone p-5 sm:p-6"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="heading mb-4">1 · Modelo</h2>
          <select
            value={selectedModelId}
            onChange={(e) => pickModel(e.target.value)}
            className="w-full sm:max-w-md border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            <option value="">— Elegí un modelo —</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          {loading && <p className="text-sm text-ink-muted mt-3">Cargando…</p>}
          {error && <p className="text-sm text-terracotta mt-3">{error}</p>}
        </section>

        {data && data.variants.length > 0 && (
          <section
            className="border border-line bg-bone p-5 sm:p-6"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h2 className="heading mb-4">2 · Variante</h2>
            <div className="flex flex-wrap gap-2">
              {data.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => pickVariant(v.id)}
                  className={[
                    "px-4 py-2 text-sm border transition-colors",
                    v.id === selectedVariantId
                      ? "border-ink bg-ink text-bone"
                      : "border-line bg-bone-soft text-ink hover:border-ink",
                  ].join(" ")}
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {data && data.variants.length === 0 && (
          <section
            className="border border-dashed border-line bg-bone-soft p-6 text-center text-ink-muted"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            Este modelo aún no tiene variantes cargadas.
          </section>
        )}

        {data && selectedVariant && (
          <section
            className="border border-line bg-bone p-5 sm:p-6"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h2 className="heading mb-4">3 · Ítems</h2>
            {visibleItems.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Esta variante no tiene ítems disponibles. Hablá con tu contacto en Falhaus.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {visibleItems.map((item) => {
                  const qty = qtys[item.id] ?? 0;
                  const isCheckbox = item.max_qty <= 1;
                  const locked = item.is_mandatory && item.max_qty <= item.min_qty;
                  return (
                    <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-ink">{item.name}</p>
                        {item.is_mandatory && (
                          <p className="text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                            Obligatorio
                          </p>
                        )}
                      </div>
                      {isCheckbox ? (
                        <label className="inline-flex items-center gap-2 select-none">
                          <input
                            type="checkbox"
                            checked={qty > 0}
                            disabled={locked}
                            onChange={(e) => {
                              if (locked) return;
                              setQtys((cur) => ({
                                ...cur,
                                [item.id]: e.target.checked ? Math.max(1, item.default_qty || 1) : item.min_qty,
                              }));
                            }}
                          />
                          <span className="text-sm text-ink-muted">Incluir</span>
                        </label>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, -1)}
                            className="w-8 h-8 border border-line text-ink hover:border-ink"
                            style={{ borderRadius: "var(--radius-sm)" }}
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-ink">{qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, +1)}
                            className="w-8 h-8 border border-line text-ink hover:border-ink"
                            style={{ borderRadius: "var(--radius-sm)" }}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </div>

      {/* Right-side summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div
          className="border border-line bg-bone p-6"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <p className="eyebrow">Tu cotización</p>

          {!data || !selectedVariant || !calc ? (
            <p className="mt-6 text-sm text-ink-muted">
              Elegí un modelo para ver el precio.
            </p>
          ) : (
            <>
              <p className="text-sm text-ink-muted mt-4">
                {models.find((m) => m.id === selectedModelId)?.name} ·{" "}
                {selectedVariant.name}
              </p>
              <p className="display-3 mt-2">{formatUsd(calc.precio_venta_usd)}</p>
              <p className="text-xs text-ink-subtle mt-1">
                Precio por unidad · Plan 60/40 · USD
              </p>

              <div className="mt-6 pt-6 border-t border-line">
                <SummaryItems
                  lines={calc.lines}
                />
              </div>

              <PdfButton
                userEmail={userEmail}
                modelName={models.find((m) => m.id === selectedModelId)?.name ?? ""}
                variantName={selectedVariant.name}
                lines={calc.lines}
                precioVenta={calc.precio_venta_usd}
              />
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function SummaryItems({
  lines,
}: {
  lines: { item_id: string; name: string; qty: number }[];
}) {
  if (lines.length === 0) {
    return (
      <p className="text-sm text-ink-muted">Sin ítems seleccionados.</p>
    );
  }
  return (
    <ul className="space-y-1 text-sm">
      {lines.map((l) => (
        <li key={l.item_id} className="flex items-center justify-between gap-3 text-ink-muted">
          <span className="truncate">{l.name}</span>
          {l.qty > 1 && <span className="text-ink-subtle">×{l.qty}</span>}
        </li>
      ))}
    </ul>
  );
}

function PdfButton({
  userEmail,
  modelName,
  variantName,
  lines,
  precioVenta,
}: {
  userEmail: string;
  modelName: string;
  variantName: string;
  lines: { item_id: string; name: string; qty: number }[];
  precioVenta: number;
}) {
  const [downloading, setDownloading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onClick() {
    setDownloading(true);
    setErr(null);
    try {
      await downloadQuotePdf({
        userEmail,
        modelName,
        variantName,
        items: lines.map((l) => ({ name: l.name, qty: l.qty })),
        precio_venta_usd: precioVenta,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error al generar el PDF.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={onClick}
        disabled={downloading}
        className="btn-primary w-full"
      >
        {downloading ? "Generando…" : "Guardar PDF"}
      </button>
      {err && <p className="text-sm text-terracotta mt-2">{err}</p>}
    </div>
  );
}
