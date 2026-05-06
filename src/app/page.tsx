import { Contacto } from "@/components/Contacto";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Modelos } from "@/components/Modelos";
import { Navbar } from "@/components/Navbar";
import { Nosotros } from "@/components/Nosotros";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Modelos />
        <Nosotros />
        <FAQ />
        <Contacto />
      </main>
      <Footer />
    </>
  );
}
