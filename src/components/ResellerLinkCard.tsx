"use client";

import { useState } from "react";

export function ResellerLinkCard({ quoteUrl }: { quoteUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(quoteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="border border-line bg-bone-soft p-5 sm:p-6"
      style={{ borderRadius: "var(--radius-md)" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">Link para resellers</p>
          <p className="text-sm text-ink-muted mt-2 max-w-xl">
            Compartí esta URL con resellers / aliados. Está detrás del muro de
            ingreso — solo entran usuarios con cuenta.
          </p>
        </div>
        <div className="flex items-center gap-3 min-w-0">
          <code
            className="text-sm text-ink bg-bone border border-line px-3 py-2 truncate max-w-[28ch] sm:max-w-[40ch]"
            style={{ borderRadius: "var(--radius-sm)" }}
            title={quoteUrl}
          >
            {quoteUrl}
          </code>
          <button
            type="button"
            onClick={copy}
            className="btn-secondary whitespace-nowrap"
          >
            {copied ? "¡Copiado!" : "Copiar"}
          </button>
        </div>
      </div>
    </div>
  );
}
