"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "@/lib/auth/actions";

const initialState: SignInState = { status: "idle" };

type Props = {
  /** Path to redirect to after successful sign-in. Must start with "/". */
  next?: string;
};

export function SignInForm({ next = "/" }: Props) {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />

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

      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-ink">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          suppressHydrationWarning
          className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}

      <button type="submit" className="btn-primary w-full justify-center" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
