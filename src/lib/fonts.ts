import {
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  Geist,
  IBM_Plex_Sans,
  Instrument_Serif,
  Inter,
  Manrope,
  Playfair_Display,
  Space_Grotesk,
  Work_Sans,
} from "next/font/google";

/**
 * All candidate fonts are declared once here so the studio can switch between
 * them at runtime by remapping --font-display / --font-sans. Only the active
 * font is rendered, but all are available without a rebuild.
 *
 * `preload: false` on non-defaults avoids preloading bytes the visitor likely
 * won't see. Once a final pairing is locked in we'll prune this list.
 */

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  preload: false,
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/**
 * Combined className containing every font's CSS variable, so any of them
 * can be referenced from CSS at any time. Apply once to <html>.
 */
export const fontVariableClassName = [
  fraunces.variable,
  instrumentSerif.variable,
  playfair.variable,
  cormorant.variable,
  dmSerif.variable,
  spaceGrotesk.variable,
  inter.variable,
  geist.variable,
  dmSans.variable,
  manrope.variable,
  plexSans.variable,
  workSans.variable,
].join(" ");
