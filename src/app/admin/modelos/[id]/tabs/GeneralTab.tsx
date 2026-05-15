"use client";

import { useActionState } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { updateGeneralAction } from "../../actions";
import {
  FormActions,
  StatusMessage,
  TextArea,
  TextField,
  initialActionState,
} from "./_shared";

export function GeneralTab({ payload }: { payload: ModelEditPayload }) {
  const bound = updateGeneralAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);

  return (
    <form action={action} className="grid gap-5 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-5">
        <TextField label="Nombre"    name="name"       defaultValue={payload.name} required />
        <TextField label="Slug"      name="slug"       defaultValue={payload.slug} required />
      </div>
      <TextField   label="Tagline"   name="tagline"    defaultValue={payload.tagline} />
      <div className="grid sm:grid-cols-2 gap-5">
        <TextField label="Categoría" name="category"   defaultValue={payload.category} placeholder="ej. Casa modular" />
        <TextField label="Superficie" name="area"      defaultValue={payload.area}     placeholder="ej. 36 m² / 72 m²" />
      </div>
      <TextField   label="Dimensiones" name="dimensions" defaultValue={payload.dimensions} />
      <TextArea    label="Descripción" name="description" rows={8} defaultValue={payload.description} />
      <div className="grid sm:grid-cols-2 gap-5 items-end">
        <TextField label="Orden" name="sort_order" type="number" defaultValue={payload.sort_order} />
        <label className="flex items-center gap-2 text-sm pb-3">
          <input type="checkbox" name="published" defaultChecked={payload.published} />
          Publicado
        </label>
      </div>
      <StatusMessage state={state} />
      <FormActions pending={pending} />
    </form>
  );
}
