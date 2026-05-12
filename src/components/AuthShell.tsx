import Image from "next/image";
import { Navbar } from "@/components/Navbar";

type Props = {
  eyebrow: string;
  title: string;
  lede?: React.ReactNode;
  children: React.ReactNode;
  /** Optional footer line below the form (e.g. "Volver al inicio"). */
  footer?: React.ReactNode;
};

export function AuthShell({ eyebrow, title, lede, children, footer }: Props) {
  return (
    <>
      <Navbar variant="auto" />
      <main className="relative isolate min-h-[100svh] overflow-hidden bg-ink">
        {/* Full-bleed Horizonte hero */}
        <Image
          src="/nova/nova-hero.png"
          alt="Casa modular Falhaus Horizonte"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/35 to-ink/65 pointer-events-none" />

        {/* Centered card — pushed below the fixed navbar */}
        <div className="relative z-10 flex items-center justify-center px-5 sm:px-8 pt-20 sm:pt-24 pb-12 min-h-[100svh]">
          <div
            className="bg-bone shadow-lift px-6 py-8 sm:px-9 sm:py-10"
            style={{
              borderRadius: "var(--radius-md)",
              width: "clamp(35rem, 80vw, 30rem)",
              maxWidth: "100%",
            }}
          >
            <div className="space-y-7">
              <header className="space-y-2">
                <p className="eyebrow">{eyebrow}</p>
                <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink leading-tight">
                  {title}
                </h1>
                {lede && (
                  <p className="text-sm text-ink-muted leading-relaxed pt-1">
                    {lede}
                  </p>
                )}
              </header>

              {children}

              {footer && (
                <div className="pt-5 border-t border-line text-sm text-ink-muted">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
