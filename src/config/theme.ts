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
  | "space-grotesk";

export type SansFontKey =
  | "inter"
  | "geist"
  | "dm-sans"
  | "manrope"
  | "plex-sans"
  | "work-sans";

export type RadiusPreset = "sharp" | "soft" | "pill";

export type ThemeConfig = {
  fonts: {
    display: DisplayFontKey;
    sans: SansFontKey;
  };
  display: {
    weight: 300 | 400 | 500 | 600;
    tracking: string; // e.g. "-0.02em"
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
  },
  display: {
    weight: 300,
    tracking: "-0.02em",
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

/**
 * Catalog of available fonts. The cssVar values must match the variables
 * declared in `src/lib/fonts.ts`.
 */
export const FONT_CATALOG: {
  display: Record<DisplayFontKey, { label: string; cssVar: string; stack: string }>;
  sans: Record<SansFontKey, { label: string; cssVar: string; stack: string }>;
} = {
  display: {
    fraunces:           { label: "Fraunces",           cssVar: "--font-fraunces",         stack: "serif" },
    "instrument-serif": { label: "Instrument Serif",   cssVar: "--font-instrument-serif", stack: "serif" },
    playfair:           { label: "Playfair Display",   cssVar: "--font-playfair",         stack: "serif" },
    cormorant:          { label: "Cormorant Garamond", cssVar: "--font-cormorant",        stack: "serif" },
    "dm-serif":         { label: "DM Serif Display",   cssVar: "--font-dm-serif",         stack: "serif" },
    "space-grotesk":    { label: "Space Grotesk",      cssVar: "--font-space-grotesk",    stack: "sans-serif" },
  },
  sans: {
    inter:       { label: "Inter",          cssVar: "--font-inter",      stack: "sans-serif" },
    geist:       { label: "Geist",          cssVar: "--font-geist",      stack: "sans-serif" },
    "dm-sans":   { label: "DM Sans",        cssVar: "--font-dm-sans",    stack: "sans-serif" },
    manrope:     { label: "Manrope",        cssVar: "--font-manrope",    stack: "sans-serif" },
    "plex-sans": { label: "IBM Plex Sans",  cssVar: "--font-plex-sans",  stack: "sans-serif" },
    "work-sans": { label: "Work Sans",      cssVar: "--font-work-sans",  stack: "sans-serif" },
  },
};

export const RADIUS_PRESETS: Record<RadiusPreset, { sm: string; md: string; lg: string; xl: string }> = {
  sharp: { sm: "0",        md: "0.125rem", lg: "0.25rem",  xl: "0.375rem" },
  soft:  { sm: "0.25rem",  md: "0.5rem",   lg: "0.75rem",  xl: "1rem"     },
  pill:  { sm: "0.5rem",   md: "1rem",     lg: "1.5rem",   xl: "9999px"   },
};
