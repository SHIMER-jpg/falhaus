"use client";

import { useActionState, useState } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { replaceItemsAction } from "../../actions";
import {
  FormActions,
  StatusMessage,
  initialActionState,
  tempId,
} from "./_shared";

type ItemDraft = {
  key: string;       // stable local key (id || tempId)
  id?: string;       // present for rows already in DB
  name: string;
  is_mandatory: boolean;
  min_qty: number;
  max_qty: number;
  default_qty: number;
  sort_order: number;
};

function clampDefault(d: ItemDraft): ItemDraft {
  const min = Math.max(0, d.min_qty);
  const max = Math.max(min, d.max_qty);
  const def = Math.min(Math.max(d.default_qty, min), max);
  return { ...d, min_qty: min, max_qty: max, default_qty: def };
}

export function ItemsTab({ payload }: { payload: ModelEditPayload }) {
  const bound = replaceItemsAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);

  const [items, setItems] = useState<ItemDraft[]>(() =>
    payload.items.map((it) => ({
      key: it.id,
      id: it.id,
      name: it.name,
      is_mandatory: it.is_mandatory,
      min_qty: it.min_qty,
      max_qty: it.max_qty,
      default_qty: it.default_qty,
      sort_order: it.sort_order,
    })),
  );

  function patch(i: number, p: Partial<ItemDraft>) {
    setItems((cur) =>
      cur.map((it, idx) => (idx === i ? clampDefault({ ...it, ...p }) : it)),
    );
  }
  function move(i: number, dir: -1 | 1) {
    setItems((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = cur.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next.map((it, idx) => ({ ...it, sort_order: idx }));
    });
  }
  function remove(i: number) {
    setItems((cur) => cur.filter((_, idx) => idx !== i).map((it, idx) => ({ ...it, sort_order: idx })));
  }
  function add() {
    setItems((cur) => [
      ...cur,
      {
        key: tempId(),
        name: "",
        is_mandatory: false,
        min_qty: 0,
        max_qty: 1,
        default_qty: 0,
        sort_order: cur.length,
      },
    ]);
  }

  const serialized = items.map((it) => ({
    id: it.id,
    name: it.name.trim(),
    is_mandatory: it.is_mandatory,
    min_qty: it.min_qty,
    max_qty: it.max_qty,
    default_qty: it.default_qty,
    sort_order: it.sort_order,
  }));

  return (
    <form action={action} className="grid gap-5">
      <p className="text-sm text-ink-muted max-w-2xl">
        Catálogo compartido por todas las variantes. Los precios por
        variante se asignan en la pestaña <strong>Variantes y precios</strong>.
      </p>

      <div
        className="border border-line bg-bone overflow-x-auto"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <table className="w-full text-sm">
          <thead className="bg-bone-soft text-ink-muted text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Orden</th>
              <th className="px-3 py-2 font-medium">Nombre</th>
              <th className="px-3 py-2 font-medium">Obligatorio</th>
              <th className="px-3 py-2 font-medium">Min</th>
              <th className="px-3 py-2 font-medium">Max</th>
              <th className="px-3 py-2 font-medium">Default</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.key} className="border-t border-line">
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => move(i, -1)} className="text-ink-muted hover:text-ink">↑</button>
                    <button type="button" onClick={() => move(i, 1)} className="text-ink-muted hover:text-ink">↓</button>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <input
                    value={it.name}
                    onChange={(e) => patch(i, { name: e.target.value })}
                    className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                    style={{ borderRadius: "var(--radius-sm)" }}
                    placeholder="BASE, COCINA, BAÑO…"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={it.is_mandatory}
                    onChange={(e) => patch(i, { is_mandatory: e.target.checked })}
                  />
                </td>
                <td className="px-3 py-2 w-20">
                  <input
                    type="number"
                    min={0}
                    value={it.min_qty}
                    onChange={(e) => patch(i, { min_qty: Number(e.target.value) || 0 })}
                    className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                    style={{ borderRadius: "var(--radius-sm)" }}
                  />
                </td>
                <td className="px-3 py-2 w-20">
                  <input
                    type="number"
                    min={0}
                    value={it.max_qty}
                    onChange={(e) => patch(i, { max_qty: Number(e.target.value) || 0 })}
                    className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                    style={{ borderRadius: "var(--radius-sm)" }}
                  />
                </td>
                <td className="px-3 py-2 w-20">
                  <input
                    type="number"
                    min={0}
                    value={it.default_qty}
                    onChange={(e) => patch(i, { default_qty: Number(e.target.value) || 0 })}
                    className="w-full border border-line bg-bone-soft px-2 py-1 text-ink outline-none focus:border-ink"
                    style={{ borderRadius: "var(--radius-sm)" }}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="text-terracotta underline-offset-4 hover:underline"
                  >
                    Quitar
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-ink-muted">
                  Sin ítems todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button type="button" onClick={add} className="btn-secondary">+ Agregar ítem</button>
        <input type="hidden" name="items" value={JSON.stringify(serialized)} />
        <StatusMessage state={state} />
      </div>

      <FormActions pending={pending} saveLabel="Guardar catálogo" />
    </form>
  );
}
