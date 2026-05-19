"use client";

import { useActionState } from "react";
import {
  FHS_CONFIG_FIELDS,
  type FhsConfig,
} from "@/lib/fhs-config/types";
import { updateFhsConfigAction, type ActionState } from "./actions";

const initialState: ActionState = { status: "idle" };

const GROUPS = ["Ganancia", "Flete", "Impuestos", "Cargos fijos"] as const;

export function ConfigForm({ config }: { config: FhsConfig }) {
  const [state, action, pending] = useActionState(updateFhsConfigAction, initialState);

  return (
    <form action={action} className="grid gap-10 max-w-3xl">
      {GROUPS.map((group) => {
        const fields = FHS_CONFIG_FIELDS.filter((f) => f.group === group);
        if (fields.length === 0) return null;
        return (
          <section key={group}>
            <h2 className="heading mb-4">{group}</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {fields.map((f) => (
                <NumberField
                  key={f.key}
                  name={f.key}
                  label={f.label}
                  unit={f.unit}
                  help={f.help}
                  defaultValue={config[f.key]}
                />
              ))}
            </div>
          </section>
        );
      })}

      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="text-sm text-forest">{state.message}</p>
      )}

      <div className="flex items-center justify-end gap-3 sticky bottom-4">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}

function NumberField({
  name,
  label,
  unit,
  help,
  defaultValue,
}: {
  name: string;
  label: string;
  unit: "USD" | "%";
  help?: string;
  defaultValue: number;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type="number"
          step="any"
          min={0}
          defaultValue={defaultValue}
          suppressHydrationWarning
          className="w-full border border-line bg-bone-soft pl-4 pr-12 py-3 text-ink outline-none focus:border-ink"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-subtle uppercase tracking-[0.14em]"
          aria-hidden
        >
          {unit}
        </span>
      </div>
      {help && <p className="text-xs text-ink-muted">{help}</p>}
    </div>
  );
}
