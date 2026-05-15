"use client";

import { useActionState } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { updateCualidadesAction } from "../../actions";
import { FormActions, StatusMessage, TextArea, initialActionState } from "./_shared";

export function CualidadesTab({ payload }: { payload: ModelEditPayload }) {
  const bound = updateCualidadesAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);

  return (
    <form action={action} className="grid gap-5 max-w-2xl">
      <p className="text-sm text-ink-muted">
        Estos campos se muestran en la página pública del modelo y no
        intervienen en la calculadora.
      </p>

      <TextArea
        label="Instalación aproximada"
        name="installation"
        rows={3}
        defaultValue={payload.installation}
      />
      <TextArea
        label="Personalización"
        name="customization"
        rows={3}
        defaultValue={payload.customization}
      />
      <TextArea
        label="Usos ideales (uno por línea)"
        name="uses"
        rows={6}
        defaultValue={(payload.uses ?? []).join("\n")}
      />

      <StatusMessage state={state} />
      <FormActions pending={pending} />
    </form>
  );
}
