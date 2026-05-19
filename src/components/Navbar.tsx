"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "./ArrowRight";
import { Wordmark } from "./Wordmark";

const NAV_LINKS = [
  { href: "/#modelos",  label: "Modelos" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#contacto", label: "Contacto" },
];

type NavbarProps = {
  /**
   * - "auto": transparent on top, light-solid (bone) when scrolled — for the home hero.
   * - "solid": always light-solid (bone) — for logged-in admin chrome on a bone background.
   * - "dark": always dark-solid (ink) — for the auth screens that sit over a dark hero.
   */
  variant?: "auto" | "solid" | "dark";
};

export function Navbar({ variant = "auto" }: NavbarProps = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (variant !== "auto") return;
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  // Pick visual mode. Opening the mobile menu forces an opaque background for legibility.
  let appearance: "transparent" | "light" | "dark";
  if (variant === "dark") appearance = "dark";
  else if (variant === "solid") appearance = "light";
  else appearance = scrolled || open ? "light" : "transparent";

  const onDark = appearance !== "light"; // dark *or* transparent over dark hero

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        appearance === "light" && "bg-bone/95 backdrop-blur-md border-b border-line",
        appearance === "dark"  && "bg-ink/95 backdrop-blur-md border-b border-bone/15",
        appearance === "transparent" && "bg-transparent",
      ].filter(Boolean).join(" ")}
    >
      <div className="container-page flex items-center justify-between h-16 sm:h-20">
        <Link href="/" className="flex items-center gap-2" aria-label="Falhaus inicio">
          <Image
            src="/falhaus/logo-iso.png"
            alt="Falhaus"
            width={36}
            height={44}
            priority
            className={onDark ? "brightness-0 invert" : "brightness-0"}
          />
          <Wordmark
            height={20}
            invert={onDark}
            priority
            className="transition-[filter] duration-300"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={[
                "text-sm tracking-wide transition-colors",
                onDark ? "text-bone/80 hover:text-bone" : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/#contacto"
            className={`btn-primary !px-5 !py-2.5 ${onDark ? "on-dark" : ""}`}
          >
            Contactar
            <ArrowRight />
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          className={[
            "sm:hidden flex flex-col gap-1.5 p-2 -mr-2 transition-colors",
            onDark ? "text-bone" : "text-ink",
          ].join(" ")}
        >
          <span
            className={[
              "h-px w-6 bg-current transition-transform duration-200",
              open ? "translate-y-[7px] rotate-45" : "",
            ].join(" ")}
          />
          <span
            className={[
              "h-px w-6 bg-current transition-opacity duration-200",
              open ? "opacity-0" : "",
            ].join(" ")}
          />
          <span
            className={[
              "h-px w-6 bg-current transition-transform duration-200",
              open ? "-translate-y-[7px] -rotate-45" : "",
            ].join(" ")}
          />
        </button>
      </div>

      {/* Mobile sheet — matches the active appearance (light or dark) */}
      <div
        className={[
          "sm:hidden overflow-hidden border-b transition-[max-height] duration-300",
          appearance === "dark" ? "bg-ink border-bone/15" : "bg-bone border-line",
          open ? "max-h-96" : "max-h-0",
        ].join(" ")}
      >
        <nav className={["container-page py-6 flex flex-col gap-5", appearance === "dark" ? "on-dark" : ""].join(" ")}>
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={appearance === "dark" ? "text-bone text-lg" : "text-ink text-lg"}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/#contacto"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 self-start"
          >
            Contactar
            <ArrowRight />
          </Link>
        </nav>
      </div>
    </header>
  );
}
