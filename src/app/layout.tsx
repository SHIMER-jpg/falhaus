import type { Metadata } from "next";
import "./globals.css";
import { fontVariableClassName } from "@/lib/fonts";
import { readTheme } from "@/lib/theme-store";
import { themeToCssVars } from "@/lib/theme-vars";
import { FacebookPixel } from "@/components/FacebookPixel";

export const metadata: Metadata = {
  title: "Falhaus — Casas modulares listas para vivir, trabajar o emprender",
  description:
    "Diseño, fabricación e instalación de casas modulares en Argentina. Precio claro, entrega rápida, acompañamiento técnico.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await readTheme();
  const cssVars = themeToCssVars(theme);

  return (
    <html
      lang="es-AR"
      className={`${fontVariableClassName} h-full`}
      style={cssVars}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <FacebookPixel />
        {children}
      </body>
    </html>
  );
}
