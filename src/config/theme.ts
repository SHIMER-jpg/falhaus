/**
 * Theme configuration — typed shape for the file-backed design tokens.
 * The runtime values live in `theme.json` and are read on every render.
 */

export type DisplayFontKey =
  | "fraunces"
  | "instrument-serif"
  | "playfair"
  | "cormorant"
  | "dm-serif"
  | "space-grotesk"
  | "eb-garamond"
  | "bodoni-moda"
  | "newsreader"
  | "lora"
  | "crimson-pro"
  | "spectral";

export type SansFontKey =
  | "inter"
  | "geist"
  | "dm-sans"
  | "manrope"
  | "plex-sans"
  | "work-sans"
  | "archivo"
  | "onest"
  | "outfit"
  | "bricolage"
  | "albert-sans"
  | "hanken-grotesk";

/**
 * Labels (eyebrows) can pick from monospaces — where character matters
 * most — and a curated set of distinctive sans/displays that read well
 * at tiny uppercase sizes.
 */
export type LabelFontKey =
  // monos
  | "jetbrains-mono"
  | "geist-mono"
  | "plex-mono"
  | "space-mono"
  | "fira-code"
  // distinctive sans
  | "space-grotesk"
  | "archivo"
  | "plex-sans"
  | "work-sans"
  | "geist"
  | "inter";

export type RadiusPreset = "sharp" | "soft" | "pill";

export type ThemeConfig = {
  fonts: {
    display: DisplayFontKey;
    sans: SansFontKey;
    label: LabelFontKey;
  };
  display: {
    weight: 300 | 400 | 500 | 600;
    tracking: string; // e.g. "-0.02em"
  };
  label: {
    weight: 300 | 400 | 500 | 600 | 700;
    tracking: string;   // e.g. "0.18em"
    uppercase: boolean;
  };
  body: {
    weight: 400 | 500;
  };
  colors: {
    bone: string;
    boneSoft: string;
    sand: string;
    clay: string;
    line: string;
    ink: string;
    inkMuted: string;
    inkSubtle: string;
    forest: string;
    forestHover: string;
    terracotta: string;
  };
  radius: RadiusPreset;
};

export const DEFAULT_THEME: ThemeConfig = {
  fonts: {
    display: "fraunces",
    sans: "inter",
    label: "inter",
  },
  display: {
    weight: 300,
    tracking: "-0.02em",
  },
  label: {
    weight: 500,
    tracking: "0.18em",
    uppercase: true,
  },
  body: {
    weight: 400,
  },
  colors: {
    bone: "#faf7f2",
    boneSoft: "#f4efe6",
    sand: "#e8e1d5",
    clay: "#c9b89a",
    line: "#e3dccf",
    ink: "#1a1a1a",
    inkMuted: "#5c5c5a",
    inkSubtle: "#8a8a85",
    forest: "#2a3d2e",
    forestHover: "#1f2e22",
    terracotta: "#b95c3c",
  },
  radius: "soft",
};

type FontEntry = { label: string; cssVar: string; stack: string };

/**
 * Catalog of available fonts. The cssVar values must match the variables
 * declared in `src/lib/fonts.ts`.
 */
export const FONT_CATALOG: {
  display: Record<DisplayFontKey, FontEntry>;
  sans: Record<SansFontKey, FontEntry>;
  label: Record<LabelFontKey, FontEntry>;
} = {
  display: {
    fraunces:           { label: "Fraunces",            cssVar: "--font-fraunces",          stack: "serif" },
    "instrument-serif": { label: "Instrument Serif",    cssVar: "--font-instrument-serif",  stack: "serif" },
    playfair:           { label: "Playfair Display",    cssVar: "--font-playfair",          stack: "serif" },
    cormorant:          { label: "Cormorant Garamond",  cssVar: "--font-cormorant",         stack: "serif" },
    "dm-serif":         { label: "DM Serif Display",    cssVar: "--font-dm-serif",          stack: "serif" },
    "space-grotesk":    { label: "Space Grotesk",       cssVar: "--font-space-grotesk",     stack: "sans-serif" },
    "eb-garamond":      { label: "EB Garamond",         cssVar: "--font-eb-garamond",       stack: "serif" },
    "bodoni-moda":      { label: "Bodoni Moda",         cssVar: "--font-bodoni-moda",       stack: "serif" },
    newsreader:         { label: "Newsreader",          cssVar: "--font-newsreader",        stack: "serif" },
    lora:               { label: "Lora",                cssVar: "--font-lora",              stack: "serif" },
    "crimson-pro":      { label: "Crimson Pro",         cssVar: "--font-crimson-pro",       stack: "serif" },
    spectral:           { label: "Spectral",            cssVar: "--font-spectral",          stack: "serif" },
  },
  sans: {
    inter:           { label: "Inter",             cssVar: "--font-inter",          stack: "sans-serif" },
    geist:           { label: "Geist",             cssVar: "--font-geist",          stack: "sans-serif" },
    "dm-sans":       { label: "DM Sans",           cssVar: "--font-dm-sans",        stack: "sans-serif" },
    manrope:         { label: "Manrope",           cssVar: "--font-manrope",        stack: "sans-serif" },
    "plex-sans":     { label: "IBM Plex Sans",     cssVar: "--font-plex-sans",      stack: "sans-serif" },
    "work-sans":     { label: "Work Sans",         cssVar: "--font-work-sans",      stack: "sans-serif" },
    archivo:         { label: "Archivo",           cssVar: "--font-archivo",        stack: "sans-serif" },
    onest:           { label: "Onest",             cssVar: "--font-onest",          stack: "sans-serif" },
    outfit:          { label: "Outfit",            cssVar: "--font-outfit",         stack: "sans-serif" },
    bricolage:       { label: "Bricolage Grotesque", cssVar: "--font-bricolage",    stack: "sans-serif" },
    "albert-sans":   { label: "Albert Sans",       cssVar: "--font-albert-sans",    stack: "sans-serif" },
    "hanken-grotesk":{ label: "Hanken Grotesk",    cssVar: "--font-hanken-grotesk", stack: "sans-serif" },
  },
  label: {
    "jetbrains-mono": { label: "JetBrains Mono",   cssVar: "--font-jetbrains-mono", stack: "monospace" },
    "geist-mono":     { label: "Geist Mono",       cssVar: "--font-geist-mono",     stack: "monospace" },
    "plex-mono":      { label: "IBM Plex Mono",    cssVar: "--font-plex-mono",      stack: "monospace" },
    "space-mono":     { label: "Space Mono",       cssVar: "--font-space-mono",     stack: "monospace" },
    "fira-code":      { label: "Fira Code",        cssVar: "--font-fira-code",      stack: "monospace" },
    "space-grotesk":  { label: "Space Grotesk",    cssVar: "--font-space-grotesk",  stack: "sans-serif" },
    archivo:          { label: "Archivo",          cssVar: "--font-archivo",        stack: "sans-serif" },
    "plex-sans":      { label: "IBM Plex Sans",    cssVar: "--font-plex-sans",      stack: "sans-serif" },
    "work-sans":      { label: "Work Sans",        cssVar: "--font-work-sans",      stack: "sans-serif" },
    geist:            { label: "Geist",            cssVar: "--font-geist",          stack: "sans-serif" },
    inter:            { label: "Inter",            cssVar: "--font-inter",          stack: "sans-serif" },
  },
};

export const RADIUS_PRESETS: Record<RadiusPreset, { sm: string; md: string; lg: string; xl: string }> = {
  sharp: { sm: "0",        md: "0.125rem", lg: "0.25rem",  xl: "0.375rem" },
  soft:  { sm: "0.25rem",  md: "0.5rem",   lg: "0.75rem",  xl: "1rem"     },
  pill:  { sm: "0.5rem",   md: "1rem",     lg: "1.5rem",   xl: "9999px"   },
};
