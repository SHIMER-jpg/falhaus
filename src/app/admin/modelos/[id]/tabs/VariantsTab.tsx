"use client";

import { useActionState, useMemo, useState } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { replaceVariantsAndPricesAction } from "../../actions";
import {
  FormActions,
  StatusMessage,
  initialActionState,
  tempId,
} from "./_shared";

type VariantDraft = {
  key: string;          // stable local key
  id?: string;          // real UUID if persisted
  tempId?: string;      // matches `key` for new rows; used by server to map prices
  name: string;
  surface_m2: number | null;
  units_per_container: number;
  sort_order: number;
};

// keyed by `${variantKey}::${itemId}`
type PriceMap = Record<string, string>; // raw input string; "" means "not offered"

export function VariantsTab({ payload }: { payload: ModelEditPayload }) {
  const bound = replaceVariantsAndPricesAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);

  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    payload.variants.map((v) => ({
      key: v.id,
      id: v.id,
      name: v.name,
      surface_m2: v.surface_m2,
      units_per_container: v.units_per_container,
      sort_order: v.sort_order,
    })),
  );

  const [prices, setPrices] = useState<PriceMap>(() => {
    const map: PriceMap = {};
    for (const p of payload.prices) {
      map[`${p.variant_id}::${p.item_id}`] = String(p.fob_price_usd);
    }
    return map;
  });

  const items = payload.items;

  function patchVariant(i: number, p: Partial<VariantDraft>) {
    setVariants((cur) => cur.map((v, idx) => (idx === i ? { ...v, ...p } : v)));
  }
  function addVariant() {
    const k = tempId();
    setVariants((cur) => [
      ...cur,
      {
        key: k,
        tempId: k,
        name: "",
        surface_m2: null,
        units_per_container: 1,
        sort_order: cur.length,
      },
    ]);
  }
  function removeVariant(i: number) {
    const removing = variants[i];
    setVariants((cur) => cur.filter((_, idx) => idx !== i).map((v, idx) => ({ ...v, sort_order: idx })));
    setPrices((cur) => {
      const next = { ...cur };
      for (const k of Object.keys(next)) {
        if (k.startsWith(`${removing.key}::`)) delete next[k];
      }
      return next;
    });
  }
  function moveVariant(i: number, dir: -1 | 1) {
    setVariants((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = cur.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next.map((v, idx) => ({ ...v, sort_order: idx }));
    });
  }

  const serialized = useMemo(() => {
    const serializedVariants = variants.map((v) => ({
      id: v.id,
      tempId: v.tempId,
      name: v.name.trim(),
      surface_m2: v.surface_m2,
      units_per_container: v.units_per_container,
      sort_order: v.sort_order,
    }));

    const serializedPrices: { variant_id: string; item_id: string; fob_price_usd: number | null }[] = [];
    for (const v of variants) {
      for (const it of items) {
        const raw = prices[`${v.key}::${it.id}`];
        if (raw === undefined || raw === "") continue;
        const n = Number(raw);
        if (Number.isFinite(n)) {
          serializedPrices.push({
            variant_id: v.id ?? v.key, // server resolves tempId via tempId field on variant
            item_id: it.id,
            fob_price_usd: n,
          });
        }
      }
    }

    return { variants: serializedVariants, prices: serializedPrices };
  }, [variants, prices, items]);

  return (
    <form action={action} className="grid gap-8">
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="heading">Variantes</h3>
          <button type="button" onClick={addVariant} className="btn-secondary">+ Agregar variante</button>
        </div>

        <div
          className="border border-line bg-bone overflow-x-auto"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <table className="w-full text-sm">
            <thead className="bg-bone-soft text-ink-muted text-left">
              <tr>
                <th className="px-3 py-2 font-medium">Orden</th>
                <th className="px-3 py-2 font-medium">Nombre</th>
                <th className="px-3 py-2 font-medium">m²</th>
                <th className="px-3 py-2 font-medium">Unidades/contenedor</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v, i) => (
                <tr key={v.key} className="border-t border-line">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveVariant(i, -1)} className="text-ink-muted hover:text-ink">↑</button>
                      <button type="button" onClick={() => moveVariant(i, 1)} className="text-ink-muted hover:text-ink">↓</button>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      value={v.name}
                      onChange={(e) => patchVariant(i, { name: e.target.value })}
                      className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                      style={{ borderRadius: "var(--radius-sm)" }}
                      placeholder="36m²"
                    />
                  </td>
                  <td className="px-3 py-2 w-28">
                    <input
                      type="number"
                      step="0.01"
                      value={v.surface_m2 ?? ""}
                      onChange={(e) =>
                        patchVariant(i, {
                          surface_m2: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    />
                  </td>
                  <td className="px-3 py-2 w-32">
                    <input
                      type="number"
                      min={1}
                      value={v.units_per_container}
                      onChange={(e) =>
                        patchVariant(i, { units_per_container: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeVariant(i)}
                      className="text-terracotta underline-offset-4 hover:underline"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
              {variants.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-ink-muted">
                    Sin variantes todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h3 className="heading mb-3">Grilla de precios FOB (USD)</h3>
        <p className="text-sm text-ink-muted mb-3">
          Dejá vacío para indicar que el ítem no aplica a esa variante.
          Los ítems se gestionan en la pestaña <strong>Items</strong>.
        </p>

        {items.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Aún no hay ítems cargados. Guardá el catálogo de ítems primero.
          </p>
        ) : variants.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Aún no hay variantes cargadas.
          </p>
        ) : (
          <div
            className="border border-line bg-bone overflow-x-auto"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <table className="w-full text-sm">
              <thead className="bg-bone-soft text-ink-muted text-left">
                <tr>
                  <th className="px-3 py-2 font-medium sticky left-0 bg-bone-soft">Ítem</th>
                  {variants.map((v) => (
                    <th key={v.key} className="px-3 py-2 font-medium whitespace-nowrap">
                      {v.name || "(sin nombre)"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-t border-line">
                    <td className="px-3 py-2 sticky left-0 bg-bone whitespace-nowrap">
                      {it.name}
                    </td>
                    {variants.map((v) => {
                      const k = `${v.key}::${it.id}`;
                      return (
                        <td key={k} className="px-3 py-2 w-28">
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={prices[k] ?? ""}
                            onChange={(e) =>
                              setPrices((cur) => ({ ...cur, [k]: e.target.value }))
                            }
                            className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                            style={{ borderRadius: "var(--radius-sm)" }}
                            placeholder="—"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <input type="hidden" name="payload" value={JSON.stringify(serialized)} />

      <StatusMessage state={state} />
      <FormActions pending={pending} saveLabel="Guardar variantes y precios" />
    </form>
  );
}
