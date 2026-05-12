"use client";

import { useActionState } from "react";
import { updatePassword, type ResetPasswordState } from "./actions";

const initialState: ResetPasswordState = { status: "idle" };

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-ink">
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          suppressHydrationWarning
          className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="confirm" className="block text-sm font-medium text-ink">
          Confirmar contraseña
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          suppressHydrationWarning
          className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}

      <button type="submit" className="btn-primary w-full justify-center" disabled={pending}>
        {pending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}
