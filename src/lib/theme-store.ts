import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_THEME, type ThemeConfig } from "@/config/theme";

const FILE = path.join(process.cwd(), "src/config/theme.json");

export async function readTheme(): Promise<ThemeConfig> {
  try {
    const raw = await fs.readFile(FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    return mergeTheme(DEFAULT_THEME, parsed);
  } catch {
    return DEFAULT_THEME;
  }
}

export async function writeTheme(theme: ThemeConfig): Promise<void> {
  await fs.writeFile(FILE, JSON.stringify(theme, null, 2) + "\n", "utf-8");
}

function mergeTheme(base: ThemeConfig, patch: Partial<ThemeConfig>): ThemeConfig {
  return {
    fonts:   { ...base.fonts,   ...(patch.fonts   ?? {}) },
    display: { ...base.display, ...(patch.display ?? {}) },
    label:   { ...base.label,   ...(patch.label   ?? {}) },
    body:    { ...base.body,    ...(patch.body    ?? {}) },
    colors:  { ...base.colors,  ...(patch.colors  ?? {}) },
    radius:  patch.radius ?? base.radius,
  };
}
