"use client";

import { useTransition } from "react";
import { setContactedAction } from "@/lib/contact-submissions/actions";

export function MarkContactedButton({
  id,
  contacted,
}: {
  id: string;
  contacted: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setContactedAction(id, !contacted);
        })
      }
      className="btn-secondary text-xs disabled:opacity-60"
    >
      {pending ? "…" : contacted ? "Reabrir" : "Marcar contactado"}
    </button>
  );
}
