"use client";

import { useActionState, useState } from "react";
import type { ModelEditPayload, ModelSpec } from "@/lib/models";
import { updateFichaAction } from "../../actions";
import {
  FormActions,
  StatusMessage,
  TextArea,
  TextField,
  initialActionState,
} from "./_shared";

export function FichaTab({ payload }: { payload: ModelEditPayload }) {
  const bound = updateFichaAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);
  const [specs, setSpecs] = useState<ModelSpec[]>(payload.specs ?? []);

  function update(i: number, patch: Partial<ModelSpec>) {
    setSpecs((cur) => cur.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }
  function remove(i: number) {
    setSpecs((cur) => cur.filter((_, idx) => idx !== i));
  }
  function add() {
    setSpecs((cur) => [...cur, { label: "", value: "" }]);
  }

  return (
    <form action={action} className="grid gap-8 max-w-3xl">
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="heading">Detalles técnicos</h3>
          <button type="button" onClick={add} className="btn-secondary">+ Agregar fila</button>
        </div>

        {specs.length === 0 && (
          <p className="text-sm text-ink-muted">Aún no hay specs. Agregá filas con label y valor.</p>
        )}

        <div className="space-y-3">
          {specs.map((s, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_auto] gap-3 items-end">
              <TextField
                label="Label"
                name={`spec_label_${i}`}
                value={s.label}
                onChange={(e) => update(i, { label: e.target.value })}
              />
              <TextField
                label="Valor"
                name={`spec_value_${i}`}
                value={s.value}
                onChange={(e) => update(i, { value: e.target.value })}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="text-terracotta underline-offset-4 hover:underline pb-3"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>

        <input type="hidden" name="specs" value={JSON.stringify(specs)} />
      </section>

      <section>
        <h3 className="heading mb-3">Materiales</h3>
        <TextArea
          label="Una línea por material"
          name="materials"
          rows={10}
          defaultValue={(payload.materials ?? []).join("\n")}
        />
      </section>

      <StatusMessage state={state} />
      <FormActions pending={pending} />
    </form>
  );
}
