"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = { q: string; a: ReactNode };

export function FAQItem({ q, a }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [open, setOpen] = useState(false);

  // Scroll-in from the right — each item reveals as it enters the viewport.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={[
        "border-b border-line transition-all duration-700 ease-out",
        revealed ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12",
      ].join(" ")}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-start justify-between gap-6 py-4 sm:py-5 text-left cursor-pointer"
      >
        <span className="faq-q pr-4">{q}</span>
        <span
          aria-hidden
          className={[
            "mt-1 shrink-0 text-ink-muted transition-transform duration-300",
            open ? "rotate-45" : "",
          ].join(" ")}
        >
          <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M11 2v18M2 11h18" />
          </svg>
        </span>
      </button>

      {/* grid-rows trick: animate from 0fr → 1fr for smooth height transition */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="faq-answer pb-5 pr-12 text-ink-muted">{a}</div>
        </div>
      </div>
    </div>
  );
}
