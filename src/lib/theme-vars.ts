import { FONT_CATALOG, RADIUS_PRESETS, type ThemeConfig } from "@/config/theme";
import type { CSSProperties } from "react";

/**
 * Convert a ThemeConfig into a record of CSS custom properties to be inlined
 * on the <html> element. These override the defaults declared in the
 * `@theme` block of globals.css.
 */
export function themeToCssVars(theme: ThemeConfig): CSSProperties {
  const displayFont = FONT_CATALOG.display[theme.fonts.display];
  const sansFont = FONT_CATALOG.sans[theme.fonts.sans];
  const labelFont = FONT_CATALOG.label[theme.fonts.label];
  const radii = RADIUS_PRESETS[theme.radius];

  return {
    // Active font slots — point at the chosen font's CSS variable
    "--font-display": `var(${displayFont.cssVar}), ${displayFont.stack}`,
    "--font-sans":    `var(${sansFont.cssVar}), ${sansFont.stack}`,
    "--font-label":   `var(${labelFont.cssVar}), ${labelFont.stack}`,

    // Display weight & tracking
    "--display-weight":   String(theme.display.weight),
    "--display-tracking": theme.display.tracking,

    // Label weight, tracking, transform
    "--label-weight":    String(theme.label.weight),
    "--label-tracking":  theme.label.tracking,
    "--label-transform": theme.label.uppercase ? "uppercase" : "none",

    // Body weight
    "--body-weight":      String(theme.body.weight),

    // Colors
    "--color-bone":         theme.colors.bone,
    "--color-bone-soft":    theme.colors.boneSoft,
    "--color-sand":         theme.colors.sand,
    "--color-clay":         theme.colors.clay,
    "--color-line":         theme.colors.line,
    "--color-ink":          theme.colors.ink,
    "--color-ink-muted":    theme.colors.inkMuted,
    "--color-ink-subtle":   theme.colors.inkSubtle,
    "--color-forest":       theme.colors.forest,
    "--color-forest-hover": theme.colors.forestHover,
    "--color-terracotta":   theme.colors.terracotta,
    "--color-background":   theme.colors.bone,
    "--color-foreground":   theme.colors.ink,

    // Radii
    "--radius-sm": radii.sm,
    "--radius-md": radii.md,
    "--radius-lg": radii.lg,
    "--radius-xl": radii.xl,
  } as CSSProperties;
}
