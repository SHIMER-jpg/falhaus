"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight } from "./ArrowRight";
import {
  submitContactAction,
  type SubmitContactState,
} from "@/lib/contact-submissions/actions";
import type { ContactModelOption } from "@/lib/contact-submissions/types";

const INITIAL: SubmitContactState = { status: "idle" };

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function ContactoForm({ models }: { models: ContactModelOption[] }) {
  const [state, formAction, pending] = useActionState(submitContactAction, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") {
      formRef.current?.reset();
      window.fbq?.("track", "Lead");
    }
  }, [state.status]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4"
      noValidate
    >
      <div>
        <label htmlFor="contact-name" className="eyebrow block mb-2">Nombre</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className="w-full bg-bone border border-line px-3 py-2.5 text-ink focus:outline-none focus:border-forest"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="eyebrow block mb-2">Mail</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full bg-bone border border-line px-3 py-2.5 text-ink focus:outline-none focus:border-forest"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      <div>
        <label htmlFor="contact-phone" className="eyebrow block mb-2">Teléfono</label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          className="w-full bg-bone border border-line px-3 py-2.5 text-ink focus:outline-none focus:border-forest"
          style={{ borderRadius: "var(--radius-sm)" }}
        />
      </div>

      <div>
        <label htmlFor="contact-use" className="eyebrow block mb-2">Modelo de interés</label>
        <select
          id="contact-use"
          name="use_case"
          required
          defaultValue=""
          className="w-full bg-bone border border-line px-3 py-2.5 text-ink focus:outline-none focus:border-forest"
          style={{ borderRadius: "var(--radius-sm)" }}
        >
          <option value="" disabled>Elegí un modelo</option>
          {models.map((m) => (
            <option key={m.slug} value={m.name}>{m.name}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-primary self-start mt-2 disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar cotización"}
        <ArrowRight />
      </button>

      {state.status === "ok" && (
        <p className="text-sm text-forest mt-1">
          ¡Gracias! Te contactamos a la brevedad.
        </p>
      )}
      {state.status === "error" && (
        <p className="text-sm text-red-700 mt-1">{state.message}</p>
      )}
    </form>
  );
}
