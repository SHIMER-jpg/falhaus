"use client";

import { useActionState } from "react";
import { requestPasswordReset, type ForgotPasswordState } from "./actions";

const initialState: ForgotPasswordState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialState);

  if (state.status === "success") {
    return (
      <p className="body text-ink-muted">
        Si existe una cuenta con ese email, te enviamos un enlace para definir tu
        contraseña. Revisá tu bandeja de entrada.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium text-ink">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          suppressHydrationWarning
          className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}

      <button type="submit" className="btn-primary w-full justify-center" disabled={pending}>
        {pending ? "Enviando…" : "Enviar enlace"}
      </button>
    </form>
  );
}
