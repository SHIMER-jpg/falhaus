"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { createModelAction, deleteModelAction, type ActionState } from "./actions";
import type { ModelSummary } from "@/lib/models";

const initialState: ActionState = { status: "idle" };

export function ModelsAdminClient({ models }: { models: ModelSummary[] }) {
  const [creating, setCreating] = useState(false);

  return (
    <>
      <div className="flex items-end justify-between gap-6 mb-10">
        <div>
          <p className="eyebrow">Admin · Modelos</p>
          <h1 className="display-2 mt-3">Gestión de modelos</h1>
          <p className="lede mt-3 max-w-2xl">
            Editá el catálogo: imágenes, descripciones, variantes por tamaño y
            su lista de ítems con precios.
          </p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          Nuevo modelo
        </button>
      </div>

      <div
        className="border border-line bg-bone overflow-hidden"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <table className="w-full text-sm">
          <thead className="bg-bone-soft text-ink-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Nombre</th>
              <th className="text-left px-4 py-3 font-medium">Slug</th>
              <th className="text-left px-4 py-3 font-medium">Estado</th>
              <th className="text-left px-4 py-3 font-medium">Orden</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {models.map((m) => (
              <tr key={m.id} className="border-t border-line">
                <td className="px-4 py-3 text-ink">{m.name}</td>
                <td className="px-4 py-3 text-ink-muted">{m.slug}</td>
                <td className="px-4 py-3">
                  <PublishedPill published={m.published} />
                </td>
                <td className="px-4 py-3 text-ink-muted">{m.sort_order}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-4">
                    <Link
                      href={`/admin/modelos/${m.id}`}
                      className="text-ink underline-offset-4 hover:underline"
                    >
                      Editar
                    </Link>
                    <Link
                      href={`/modelos/${m.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink-muted underline-offset-4 hover:underline"
                    >
                      Ver
                    </Link>
                    <form action={deleteModelAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <button
                        type="submit"
                        className="text-terracotta underline-offset-4 hover:underline"
                        onClick={(e) => {
                          if (!confirm(`Eliminar el modelo "${m.name}"? Esto borra variantes, ítems y precios.`)) {
                            e.preventDefault();
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {models.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  Sin modelos todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {creating && <CreateModal onClose={() => setCreating(false)} />}
    </>
  );
}

function PublishedPill({ published }: { published: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 text-xs uppercase tracking-[0.14em]",
        published ? "bg-forest text-bone" : "bg-sand text-ink",
      ].join(" ")}
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {published ? "Publicado" : "Borrador"}
    </span>
  );
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(createModelAction, initialState);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
      />
      <div
        className="relative bg-bone shadow-lift w-full max-w-lg p-6 sm:p-8"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <header className="mb-6">
          <h2 className="text-xl font-medium tracking-tight text-ink">Nuevo modelo</h2>
          <p className="text-sm text-ink-muted mt-1">
            Después de crearlo, pasás al editor para cargar imágenes, variantes e ítems.
          </p>
        </header>

        <form action={formAction} className="space-y-5">
          <Field label="Nombre" name="name" required />
          <Field label="Slug" name="slug" required placeholder="ej. nomada" />
          <Field label="Tagline" name="tagline" />
          <Field label="Categoría" name="category" placeholder="ej. Casa modular" />
          <Field label="Superficie" name="area" placeholder="ej. 36 m²" />
          <Field label="Dimensiones" name="dimensions" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked />
            Publicado
          </label>

          {state.status === "error" && (
            <p className="text-sm text-terracotta">{state.message}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Creando…" : "Crear y editar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-ink">{label}</label>
      <input
        id={name}
        name={name}
        suppressHydrationWarning
        className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
        style={{ borderRadius: "var(--radius-sm)" }}
        {...rest}
      />
    </div>
  );
}
