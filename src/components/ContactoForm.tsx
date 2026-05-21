"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight } from "./ArrowRight";
import {
  submitContactAction,
  type SubmitContactState,
} from "@/lib/contact-submissions/actions";
import { CONTACT_USES, CONTACT_USE_LABEL } from "@/lib/contact-submissions/types";

const INITIAL: SubmitContactState = { status: "idle" };

export function ContactoForm() {
  const [state, formAction, pending] = useActionState(submitContactAction, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") formRef.current?.reset();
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
        <label htmlFor="contact-use" className="eyebrow block mb-2">Uso</label>
        <select
          id="contact-use"
          name="use_case"
          required
          defaultValue=""
          className="w-full bg-bone border border-line px-3 py-2.5 text-ink focus:outline-none focus:border-forest"
          style={{ borderRadius: "var(--radius-sm)" }}
        >
          <option value="" disabled>Elegí una opción</option>
          {CONTACT_USES.map((u) => (
            <option key={u} value={u}>{CONTACT_USE_LABEL[u]}</option>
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
