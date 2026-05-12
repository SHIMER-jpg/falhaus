import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/ArrowRight";
import { Navbar } from "@/components/Navbar";

export const metadata = {
  title: "Página no encontrada — Falhaus",
};

export default function NotFound() {
  return (
    <>
      <Navbar variant="auto" />
      <main className="relative isolate min-h-[100svh] overflow-hidden bg-ink">
        <Image
          src="/nova/nova-hero.png"
          alt="Casa modular Falhaus"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/45 to-ink/75 pointer-events-none" />

        <div className="relative z-10 min-h-[100svh] flex items-center justify-center px-5 sm:px-8 pt-16 sm:pt-20 pb-12">
          <div className="text-center text-bone max-w-xl">
            <p className="eyebrow !text-bone/60">Error 404</p>
            <h1 className="display-1 !text-bone mt-4">Página no encontrada</h1>
            <p className="lede !text-bone/80 mt-5">
              La página que buscás no existe o fue movida. Volvé al inicio para
              seguir explorando los modelos.
            </p>
            <div className="on-dark mt-10 flex flex-col sm:flex-row sm:items-center justify-center gap-2 sm:gap-4">
              <Link href="/" className="btn-primary">
                Volver al inicio
                <ArrowRight />
              </Link>
              <Link href="/#modelos" className="btn-secondary">
                Ver modelos
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
