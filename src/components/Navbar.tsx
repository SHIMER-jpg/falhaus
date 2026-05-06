"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "./ArrowRight";

const NAV_LINKS = [
  { href: "#modelos",  label: "Modelos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#contacto", label: "Contacto" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // When mobile menu opens, treat nav as solid for legibility.
  const solid = scrolled || open;

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        solid
          ? "bg-bone/95 backdrop-blur-md border-b border-line"
          : "bg-transparent",
      ].join(" ")}
    >
      <div className="container-page flex items-center justify-between h-16 sm:h-20">
        <Link href="/" className="flex items-center gap-2" aria-label="Falhaus inicio">
          <Image
            src="/falhaus/logo-iso.png"
            alt="Falhaus"
            width={36}
            height={44}
            priority
            className={solid ? "brightness-0" : "brightness-0 invert"}
          />
          <span
            className={[
              "font-display text-lg tracking-tight transition-colors",
              solid ? "text-ink" : "text-bone",
            ].join(" ")}
          >
            Falhaus
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={[
                "text-sm tracking-wide transition-colors",
                solid ? "text-ink-muted hover:text-ink" : "text-bone/80 hover:text-bone",
              ].join(" ")}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="#contacto"
            className={`btn-primary !px-5 !py-2.5 ${solid ? "" : "on-dark"}`}
          >
            Cotizar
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
            solid ? "text-ink" : "text-bone",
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

      {/* Mobile sheet */}
      <div
        className={[
          "sm:hidden overflow-hidden bg-bone border-b border-line transition-[max-height] duration-300",
          open ? "max-h-96" : "max-h-0",
        ].join(" ")}
      >
        <nav className="container-page py-6 flex flex-col gap-5">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-ink text-lg"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="#contacto"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 self-start"
          >
            Cotizar
            <ArrowRight />
          </Link>
        </nav>
      </div>
    </header>
  );
}
