"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const TILT_DEG = -4;
const TILT_RAD = (TILT_DEG * Math.PI) / 180;

/**
 * Desktop-only split-view overlay for the hero.
 *
 *  ┌──────────────────────┐
 *  │  old (gray) │ modular │
 *  └──────────────────────┘
 *
 * - Cursor follows the divider 1:1 (window-level listener).
 * - On scroll past the hero top, the divider slides off-screen left,
 *   fully revealing the modular house. Comes back on scroll-to-top.
 */
export function HeroSplit() {
  const containerRef = useRef<HTMLDivElement>(null);
  const oldLayerRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      sizeRef.current = { w: r.width, h: r.height };
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let scrolled = false;

    const apply = (xFraction: number) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const offsetPct = ((h * Math.tan(TILT_RAD)) / 2 / w) * 100;
      const xPct = xFraction * 100;
      const xTop = xPct + offsetPct;
      const xBottom = xPct - offsetPct;
      if (oldLayerRef.current) {
        oldLayerRef.current.style.clipPath = `polygon(${xTop}% 0%, 100% 0%, 100% 100%, ${xBottom}% 100%)`;
      }
      if (dividerRef.current) {
        dividerRef.current.style.left = `${xPct}%`;
      }
    };

    const setSmooth = (ms: number) => {
      const dur = ms > 0 ? `${ms}ms ease-out` : "0ms";
      if (oldLayerRef.current)
        oldLayerRef.current.style.transition = `clip-path ${dur}`;
      if (dividerRef.current)
        dividerRef.current.style.transition = `left ${dur}`;
    };

    const onMove = (e: PointerEvent) => {
      if (scrolled) return;
      const r = el.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const x = (e.clientX - r.left) / r.width;
      apply(Math.max(-0.05, Math.min(1.05, x)));
    };

    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const past = r.top < 0;
      if (past && !scrolled) {
        scrolled = true;
        setSmooth(600);
        apply(-0.3);
      } else if (!past && scrolled) {
        scrolled = false;
        setSmooth(0);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-ew-resize select-none"
      aria-hidden
    >
      {/* Right-side modular overlay (zoomed in 10%, nudged down on Y so the
          house lines up with the gray base layer), clipped to right of divider */}
      <div
        ref={oldLayerRef}
        className="absolute inset-0 overflow-hidden"
        style={{
          clipPath: "polygon(75% 0%, 100% 0%, 100% 100%, 75% 100%)",
          willChange: "clip-path",
        }}
      >
        <Image
          src="/hero.png"
          // Previously: /nova/nova-hero.png, /horizonte/HORIZONTE-HERO.png
          alt=""
          fill
          sizes="100vw"
          className="object-cover scale-105"
        />
      </div>

      {/* Tilted divider line */}
      <div
        ref={dividerRef}
        className="absolute top-1/2 pointer-events-none"
        style={{
          left: "75%",
          height: "140%",
          width: "1px",
          transform: `translate(-50%, -50%) rotate(${TILT_DEG}deg)`,
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(250,247,242,0.7) 12%, rgba(250,247,242,0.7) 88%, transparent 100%)",
          boxShadow: "0 0 10px rgba(250,247,242,0.35)",
          willChange: "left",
        }}
      />

      {/* Side labels — old on left (gray base), modular on right (color overlay) */}
      <div className="absolute top-24 left-8 text-ink-muted text-[10px] uppercase tracking-[0.2em] pointer-events-none">
        Construcción tradicional
      </div>
      <div className="absolute top-24 right-8 text-bone/80 text-[10px] uppercase tracking-[0.2em] pointer-events-none">
        Falhaus modular
      </div>
    </div>
  );
}
