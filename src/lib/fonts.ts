import {
  // Serifs / displays
  Cormorant_Garamond,
  DM_Serif_Display,
  Fraunces,
  Instrument_Serif,
  Playfair_Display,
  EB_Garamond,
  Bodoni_Moda,
  Newsreader,
  Lora,
  Crimson_Pro,
  Spectral,
  // Sans
  DM_Sans,
  Geist,
  IBM_Plex_Sans,
  Inter,
  Manrope,
  Space_Grotesk,
  Work_Sans,
  Archivo,
  Onest,
  Outfit,
  Bricolage_Grotesque,
  Albert_Sans,
  Hanken_Grotesk,
  // Monos
  JetBrains_Mono,
  Geist_Mono,
  IBM_Plex_Mono,
  Space_Mono,
  Fira_Code,
} from "next/font/google";

/**
 * All candidate fonts are declared once so the studio can switch between
 * them at runtime by remapping --font-display / --font-sans / --font-label.
 * Only the active fonts render. `preload: false` keeps build payloads sane
 * for fonts that aren't the active default. Prune this list once a final
 * pairing is locked in.
 */

// ── Serifs / displays ──────────────────────────────────────────────────────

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

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const crimsonPro = Crimson_Pro({
  variable: "--font-crimson-pro",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

// ── Sans ───────────────────────────────────────────────────────────────────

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

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// ── Monos (label-friendly) ────────────────────────────────────────────────

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/**
 * Combined className containing every font's CSS variable, so any of them
 * can be referenced from CSS at any time. Apply once to <html>.
 */
export const fontVariableClassName = [
  // serifs / displays
  fraunces.variable,
  instrumentSerif.variable,
  playfair.variable,
  cormorant.variable,
  dmSerif.variable,
  ebGaramond.variable,
  bodoniModa.variable,
  newsreader.variable,
  lora.variable,
  crimsonPro.variable,
  spectral.variable,
  // sans
  inter.variable,
  geist.variable,
  dmSans.variable,
  manrope.variable,
  plexSans.variable,
  workSans.variable,
  spaceGrotesk.variable,
  archivo.variable,
  onest.variable,
  outfit.variable,
  bricolage.variable,
  albertSans.variable,
  hankenGrotesk.variable,
  // monos
  jetbrainsMono.variable,
  geistMono.variable,
  plexMono.variable,
  spaceMono.variable,
  firaCode.variable,
].join(" ");
