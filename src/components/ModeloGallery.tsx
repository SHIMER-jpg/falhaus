"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  images: string[];
  modelName: string;
};

export function ModeloGallery({ images, modelName }: Props) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const total = images.length;
  const touchStartX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      setActive((i) => (i + delta + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (total <= 1 && !lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape" && lightbox) setLightbox(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, total, lightbox]);

  useEffect(() => {
    if (!lightbox) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    touchStartX.current = null;
  };

  if (total === 0) {
    return (
      <div className="relative h-[78svh] min-h-[420px] bg-ink grid place-items-center">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/40 to-transparent pointer-events-none"
        />
        <p className="eyebrow text-bone/70">Próximamente</p>
        <span className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 text-bone text-xs uppercase tracking-[0.18em] font-medium">
          {modelName}
        </span>
      </div>
    );
  }

  return (
    <>
      <div
        className="relative isolate w-full h-[78svh] min-h-[420px] max-h-[820px] bg-ink/5 overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {images.map((src, i) => {
          const isHero = /hero/i.test(src);
          return (
            <Image
              key={src}
              src={src}
              alt={`${modelName} — imagen ${i + 1}`}
              fill
              priority={i === 0}
              sizes="100vw"
              className={`transition-opacity duration-500 ${
                isHero ? "object-cover" : "object-contain"
              } ${i === active ? "opacity-100" : "opacity-0"}`}
            />
          );
        })}

        {/* Top gradient for navbar legibility when overlaid */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/45 to-transparent pointer-events-none z-10"
        />

        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="absolute inset-0 z-10 cursor-zoom-in"
          aria-label="Ampliar imagen"
        />

        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-5 sm:p-8 pointer-events-none">
          <Counter index={active} total={total} />
          <span className="text-bone text-xs uppercase tracking-[0.18em] font-medium drop-shadow-md">
            {modelName}
          </span>
        </div>
      </div>

      {total > 1 && (
        <div className="mt-3 sm:mt-4 grid grid-flow-col auto-cols-[18%] sm:auto-cols-[10%] gap-2 sm:gap-3 overflow-x-auto scrollbar-none pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver imagen ${i + 1}`}
              className={`relative aspect-[4/3] overflow-hidden bg-ink/5 transition ${
                i === active
                  ? "ring-2 ring-ink ring-offset-2 ring-offset-bone"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="15vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-ink/95 flex items-center justify-center"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Cerrar"
            className="absolute top-5 right-5 sm:top-8 sm:right-8 text-bone text-xs uppercase tracking-[0.18em] font-medium hover:opacity-70"
          >
            Cerrar ✕
          </button>

          <div className="relative w-full h-full max-w-7xl max-h-[90vh] mx-auto px-4 sm:px-12">
            <Image
              src={images[active]}
              alt={`${modelName} — imagen ${active + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {total > 1 && (
            <>
              <ChevronButton dir="left" onClick={() => go(-1)} variant="dark" />
              <ChevronButton dir="right" onClick={() => go(1)} variant="dark" />
            </>
          )}

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2">
            <Counter index={active} total={total} variant="dark" />
          </div>
        </div>
      )}
    </>
  );
}

function ChevronButton({
  dir,
  onClick,
  variant = "light",
}: {
  dir: "left" | "right";
  onClick: () => void;
  variant?: "light" | "dark";
}) {
  const onLight =
    variant === "light"
      ? "bg-bone/80 text-ink hover:bg-bone"
      : "bg-bone/10 text-bone hover:bg-bone/20";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Anterior" : "Siguiente"}
      className={`absolute top-1/2 -translate-y-1/2 z-20 ${
        dir === "left" ? "left-3 sm:left-5" : "right-3 sm:right-5"
      } size-10 sm:size-12 grid place-items-center backdrop-blur-sm transition ${onLight}`}
    >
      <span aria-hidden className="text-lg leading-none">
        {dir === "left" ? "‹" : "›"}
      </span>
    </button>
  );
}

function Counter({
  index,
  total,
  variant = "light",
}: {
  index: number;
  total: number;
  variant?: "light" | "dark";
}) {
  const color = variant === "light" ? "text-bone" : "text-bone";
  return (
    <div
      className={`flex items-center gap-3 text-xs uppercase tracking-[0.18em] font-medium drop-shadow-md ${color}`}
    >
      <span>{String(index + 1).padStart(2, "0")}</span>
      <span aria-hidden className="w-10 h-px bg-bone/60" />
      <span className="text-bone/70">{String(total).padStart(2, "0")}</span>
    </div>
  );
}
