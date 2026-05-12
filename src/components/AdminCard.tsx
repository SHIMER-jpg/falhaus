import Link from "next/link";
import { ArrowRight } from "./ArrowRight";

type Props = {
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  /**
   * Tilt of the ink sweep, in degrees. Positive tilts the right edge up,
   * negative tilts the left edge up. Pass different values per card so the
   * group reads as hand-set rather than mechanical.
   */
  tilt?: number;
};

export function AdminCard({ href, eyebrow, title, description, tilt = 3 }: Props) {
  return (
    <Link
      href={href}
      className="group relative isolate block overflow-hidden border border-line bg-bone p-8 transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-lift"
      style={{ borderRadius: "var(--radius-md)" }}
    >
      {/* Ink sweep — rises from the bottom on hover, entering at a slight tilt.
          The box is wider and starts lower than the card so the skewed bottom
          edge stays out of view; only the diagonal top edge is visible. */}
      <span
        aria-hidden
        className="absolute left-[-8%] right-[-8%] bottom-[-12%] h-0 bg-ink transition-[height] duration-500 ease-out group-hover:h-[125%]"
        style={{ transform: `skewY(${tilt}deg)`, transformOrigin: "center bottom" }}
      />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col">
        <p className="text-xs uppercase tracking-[0.18em] font-medium text-ink-muted transition-colors duration-300 group-hover:text-bone/60">
          {eyebrow}
        </p>
        <h3 className="mt-3 text-xl sm:text-2xl font-medium tracking-tight text-ink transition-colors duration-300 group-hover:text-bone">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted transition-colors duration-300 group-hover:text-bone/75">
          {description}
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-medium text-ink transition-colors duration-300 group-hover:text-bone">
          Entrar
          <ArrowRight />
        </span>
      </div>
    </Link>
  );
}
