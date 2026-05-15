"use client";

import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export type AnyActionState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export const initialActionState: AnyActionState = { status: "idle" };

export function StatusMessage({ state }: { state: AnyActionState }) {
  if (state.status === "idle") return null;
  return (
    <p
      className={[
        "text-sm",
        state.status === "error" ? "text-terracotta" : "text-forest",
      ].join(" ")}
    >
      {state.message}
    </p>
  );
}

export function TextField({
  label,
  name,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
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

export function TextArea({
  label,
  name,
  rows = 4,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-ink">{label}</label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
        style={{ borderRadius: "var(--radius-sm)" }}
        {...rest}
      />
    </div>
  );
}

export function FormActions({
  pending,
  saveLabel = "Guardar",
}: {
  pending: boolean;
  saveLabel?: string;
}) {
  return (
    <div className="flex items-center justify-end pt-2">
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Guardando…" : saveLabel}
      </button>
    </div>
  );
}

export function tempId() {
  return `tmp_${Math.random().toString(36).slice(2, 10)}`;
}
