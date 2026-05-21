"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  FONT_CATALOG,
  RADIUS_PRESETS,
  type DisplayFontKey,
  type LabelFontKey,
  type RadiusPreset,
  type SansFontKey,
  type ThemeConfig,
} from "@/config/theme";
import { themeToCssVars } from "@/lib/theme-vars";
import { saveTheme } from "./actions";

type SaveState = "idle" | "pending" | "saved" | "error";

export function StudioClient({
  initial,
  defaults,
}: {
  initial: ThemeConfig;
  defaults: ThemeConfig;
}) {
  const [theme, setTheme] = useState<ThemeConfig>(initial);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Apply CSS variables live to <html> on every change so the entire page
  // (including the studio chrome) reflects the active theme instantly.
  useEffect(() => {
    const vars = themeToCssVars(theme) as Record<string, string>;
    const root = document.documentElement;
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }
  }, [theme]);

  // Debounced auto-save to file.
  useEffect(() => {
    if (theme === initial) return;
    setSaveState("pending");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        try {
          await saveTheme(theme);
          setSaveState("saved");
          setTimeout(() => setSaveState("idle"), 1500);
        } catch {
          setSaveState("error");
        }
      });
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [theme, initial]);

  const update = <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) =>
    setTheme((t) => ({ ...t, [key]: value }));

  const updateColor = (key: keyof ThemeConfig["colors"], value: string) =>
    setTheme((t) => ({ ...t, colors: { ...t.colors, [key]: value } }));

  return (
    <div className="min-h-screen bg-bone">
      <header className="border-b border-line">
        <div className="container-page flex items-center justify-between py-5">
          <div>
            <p className="eyebrow">Studio</p>
            <h1 className="text-xl font-medium text-ink mt-1">Falhaus theme</h1>
          </div>
          <div className="flex items-center gap-4">
            <SaveBadge state={saveState} />
            <a href="/" className="btn-secondary text-xs">
              Ver homepage →
            </a>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => setTheme(defaults)}
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <div className="container-page py-10 grid gap-10 lg:grid-cols-[360px_1fr]">
        {/* CONTROLS */}
        <aside className="space-y-10 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-4">
          <Section title="Tipografía">
          <SubSection title="Títulos">
            <FontPicker
              label="Familia"
              value={theme.fonts.display}
              options={FONT_CATALOG.display}
              onChange={(v) =>
                update("fonts", { ...theme.fonts, display: v as DisplayFontKey })
              }
            />
            <RangeRow
              label="Peso"
              min={300}
              max={600}
              step={100}
              value={theme.display.weight}
              onChange={(n) =>
                update("display", { ...theme.display, weight: n as 300 | 400 | 500 | 600 })
              }
              format={(n) => `${n}`}
            />
            <TrackingPicker
              label="Tracking"
              value={theme.display.tracking}
              onChange={(v) => update("display", { ...theme.display, tracking: v })}
              min={-0.05}
              max={0.05}
              step={0.005}
            />
          </SubSection>

          <SubSection title="Labels (eyebrows)">
            <FontPicker
              label="Familia"
              value={theme.fonts.label}
              options={FONT_CATALOG.label}
              onChange={(v) =>
                update("fonts", { ...theme.fonts, label: v as LabelFontKey })
              }
            />
            <RangeRow
              label="Peso"
              min={300}
              max={700}
              step={100}
              value={theme.label.weight}
              onChange={(n) =>
                update("label", { ...theme.label, weight: n as 300 | 400 | 500 | 600 | 700 })
              }
              format={(n) => `${n}`}
            />
            <TrackingPicker
              label="Tracking"
              value={theme.label.tracking}
              onChange={(v) => update("label", { ...theme.label, tracking: v })}
              min={0}
              max={0.3}
              step={0.01}
            />
            <label className="flex items-center justify-between text-sm gap-3 pt-1">
              <span className="text-ink-muted text-xs uppercase tracking-wider">
                Uppercase
              </span>
              <input
                type="checkbox"
                checked={theme.label.uppercase}
                onChange={(e) =>
                  update("label", { ...theme.label, uppercase: e.target.checked })
                }
                className="h-4 w-4 accent-forest"
              />
            </label>
          </SubSection>

          <SubSection title="Body">
            <FontPicker
              label="Familia"
              value={theme.fonts.sans}
              options={FONT_CATALOG.sans}
              onChange={(v) =>
                update("fonts", { ...theme.fonts, sans: v as SansFontKey })
              }
            />
            <RangeRow
              label="Peso"
              min={400}
              max={500}
              step={100}
              value={theme.body.weight}
              onChange={(n) => update("body", { weight: n as 400 | 500 })}
              format={(n) => `${n}`}
            />
          </SubSection>
          </Section>

          <Section title="Color">
            <ColorRow label="Background"     value={theme.colors.bone}        onChange={(v) => updateColor("bone", v)} />
            <ColorRow label="Background soft" value={theme.colors.boneSoft}   onChange={(v) => updateColor("boneSoft", v)} />
            <ColorRow label="Sand"           value={theme.colors.sand}        onChange={(v) => updateColor("sand", v)} />
            <ColorRow label="Clay"           value={theme.colors.clay}        onChange={(v) => updateColor("clay", v)} />
            <ColorRow label="Line"           value={theme.colors.line}        onChange={(v) => updateColor("line", v)} />
            <ColorRow label="Ink (text)"     value={theme.colors.ink}         onChange={(v) => updateColor("ink", v)} />
            <ColorRow label="Ink muted"      value={theme.colors.inkMuted}    onChange={(v) => updateColor("inkMuted", v)} />
            <ColorRow label="Ink subtle"     value={theme.colors.inkSubtle}   onChange={(v) => updateColor("inkSubtle", v)} />
            <ColorRow label="Forest (CTA)"   value={theme.colors.forest}      onChange={(v) => updateColor("forest", v)} />
            <ColorRow label="Forest hover"   value={theme.colors.forestHover} onChange={(v) => updateColor("forestHover", v)} />
            <ColorRow label="Terracotta"     value={theme.colors.terracotta}  onChange={(v) => updateColor("terracotta", v)} />
          </Section>

          <Section title="Bordes">
            <div className="flex gap-2">
              {(Object.keys(RADIUS_PRESETS) as RadiusPreset[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => update("radius", r)}
                  className={`flex-1 px-3 py-2 text-xs uppercase tracking-wider border transition-colors ${
                    theme.radius === r
                      ? "border-ink bg-ink text-bone"
                      : "border-line text-ink-muted hover:border-ink/40"
                  }`}
                  style={{ borderRadius: RADIUS_PRESETS[r].md }}
                >
                  {r}
                </button>
              ))}
            </div>
          </Section>
        </aside>

        {/* PREVIEW */}
        <PreviewPane />
      </div>
    </div>
  );
}

function PreviewPane() {
  return (
    <main className="space-y-12">
      <div className="rounded-lg border border-line bg-bone-soft p-8 sm:p-12">
        <p className="eyebrow mb-6">Hero · preview</p>
        <h2 className="display-1 max-w-3xl">
          Casas modulares listas para vivir, trabajar o emprender.
        </h2>
        <p className="lede mt-6 max-w-xl">
          Diseño, fabricación e instalación de espacios modulares con precio
          claro, entrega rápida y acompañamiento técnico.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-primary">Ver modelos</button>
          <button className="btn-secondary">Contactar por WhatsApp</button>
          <button className="btn-ghost">Hablar con un asesor</button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-line p-6 bg-bone">
          <p className="eyebrow mb-4">Tipografía display</p>
          <p className="display-1">Aa</p>
          <p className="display-2 mt-2">Display dos</p>
          <p className="display-3 mt-2">Display tres</p>
        </div>
        <div className="rounded-lg border border-line p-6 bg-bone">
          <p className="eyebrow mb-4">Tipografía body</p>
          <p className="heading">Heading medium</p>
          <p className="lede mt-3">Lede paragraph para subtítulos.</p>
          <p className="body mt-3">
            Body — texto base de lectura cómoda. Lorem ipsum dolor sit amet
            consectetur adipiscing elit, sed do eiusmod tempor incididunt.
          </p>
          <p className="body-sm mt-3">Body small para metadatos y notas.</p>
        </div>
      </div>

      <div className="rounded-lg border border-line p-6 bg-bone">
        <p className="eyebrow mb-4">Paleta</p>
        <Swatches />
      </div>
    </main>
  );
}

function Swatches() {
  const swatches = [
    { name: "bone",       cls: "bg-bone border border-line" },
    { name: "bone-soft",  cls: "bg-bone-soft border border-line" },
    { name: "sand",       cls: "bg-sand" },
    { name: "clay",       cls: "bg-clay" },
    { name: "ink",        cls: "bg-ink text-bone" },
    { name: "ink-muted",  cls: "bg-ink-muted text-bone" },
    { name: "forest",     cls: "bg-forest text-bone" },
    { name: "terracotta", cls: "bg-terracotta text-bone" },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {swatches.map((s) => (
        <div
          key={s.name}
          className={`${s.cls} h-20 rounded-md flex items-end p-3 text-xs font-medium`}
        >
          {s.name}
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── helpers ───────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <p className="eyebrow">{title}</p>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function FontPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<string, { label: string; cssVar: string; stack: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="text-ink-muted text-xs uppercase tracking-wider block mb-1.5">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full bg-bone border border-line rounded-md px-3 py-2 text-ink focus:outline-none focus:border-ink/40"
      >
        {Object.entries(options).map(([key, opt]) => (
          <option key={key} value={key}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 rounded border border-line bg-bone cursor-pointer"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 bg-bone border border-line rounded-md px-3 py-2 font-mono text-xs text-ink focus:outline-none focus:border-ink/40"
      />
      <span className="text-xs text-ink-muted w-28 shrink-0 text-right">{label}</span>
    </label>
  );
}

function RangeRow({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
}) {
  return (
    <label className="block text-sm">
      <span className="text-ink-muted text-xs uppercase tracking-wider flex justify-between mb-1.5">
        <span>{label}</span>
        <span className="font-mono text-ink">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-forest"
      />
    </label>
  );
}

function TrackingPicker({
  label = "Tracking",
  value,
  onChange,
  min = -0.05,
  max = 0.05,
  step = 0.005,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  const numeric = useMemo(() => parseFloat(value.replace("em", "")) || 0, [value]);
  return (
    <label className="block text-sm">
      <span className="text-ink-muted text-xs uppercase tracking-wider flex justify-between mb-1.5">
        <span>{label}</span>
        <span className="font-mono text-ink">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={numeric}
        onChange={(e) => onChange(`${Number(e.target.value).toFixed(3)}em`)}
        className="w-full accent-forest"
      />
    </label>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 border-t border-line pt-5 first:border-t-0 first:pt-0">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink">{title}</p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  const map: Record<SaveState, { text: string; cls: string }> = {
    idle:    { text: "Sincronizado", cls: "text-ink-subtle" },
    pending: { text: "Guardando…",   cls: "text-ink-muted" },
    saved:   { text: "✓ Guardado",   cls: "text-forest" },
    error:   { text: "× Error",      cls: "text-terracotta" },
  };
  const { text, cls } = map[state];
  return <span className={`text-xs font-mono ${cls}`}>{text}</span>;
}
