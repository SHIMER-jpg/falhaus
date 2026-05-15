"use client";

import { useState } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { GeneralTab } from "./tabs/GeneralTab";
import { GalleryTab } from "./tabs/GalleryTab";
import { FichaTab } from "./tabs/FichaTab";
import { CualidadesTab } from "./tabs/CualidadesTab";
import { ItemsTab } from "./tabs/ItemsTab";
import { VariantsTab } from "./tabs/VariantsTab";

const TABS = [
  { id: "general",     label: "General" },
  { id: "galeria",     label: "Galería" },
  { id: "ficha",       label: "Ficha" },
  { id: "cualidades",  label: "Cualidades" },
  { id: "items",       label: "Items" },
  { id: "variantes",   label: "Variantes y precios" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ModelEditor({
  payload,
  initialImages,
}: {
  payload: ModelEditPayload;
  initialImages: { key: string; url: string }[];
}) {
  const [tab, setTab] = useState<TabId>("general");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line mb-8">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={[
              "px-4 py-2 text-sm uppercase tracking-[0.12em] -mb-px border-b-2",
              tab === t.id
                ? "border-ink text-ink"
                : "border-transparent text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "general"     && <GeneralTab    payload={payload} />}
      {tab === "galeria"     && <GalleryTab    payload={payload} initialImages={initialImages} />}
      {tab === "ficha"       && <FichaTab      payload={payload} />}
      {tab === "cualidades"  && <CualidadesTab payload={payload} />}
      {tab === "items"       && <ItemsTab      payload={payload} />}
      {tab === "variantes"   && <VariantsTab   payload={payload} />}
    </div>
  );
}
