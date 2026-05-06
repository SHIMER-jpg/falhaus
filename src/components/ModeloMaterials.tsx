"use client";

import { useState } from "react";

export function ModeloMaterials({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);
  const count = items.length;

  return (
    <div className="border-y border-line">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-6 py-6 sm:py-7 group"
      >
        <span className="eyebrow">Materiales y terminaciones</span>
        <span className="flex items-center gap-4 text-ink-muted text-xs">
          <span>{count > 0 ? `${count} ítems` : "Próximamente"}</span>
          <span
            aria-hidden
            className={`inline-block size-5 grid place-items-center transition-transform ${
              open ? "rotate-45" : ""
            }`}
          >
            +
          </span>
        </span>
      </button>

      {open && count > 0 && (
        <ul className="pb-8 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-2 text-base text-ink">
          {items.map((m) => (
            <li key={m} className="py-2 border-t border-line first:border-t-0 sm:[&:nth-child(2)]:border-t-0">
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
