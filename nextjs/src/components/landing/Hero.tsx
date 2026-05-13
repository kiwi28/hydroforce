import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="bg-gradient-to-b from-navy-900 to-navy-800 px-4 py-20 text-center md:py-28">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold leading-tight text-surface-white md:text-5xl lg:text-6xl">
          Curățenie Profesională{" "}
          <span className="text-brand-blue">prin Presiune</span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-text-light md:text-lg">
          Redăm strălucirea suprafețelor tale — pavaje, fațade, acoperișuri,
          panouri solare și multe altele.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href="/contact">
            <Button size="lg" className="bg-brand-blue hover:bg-brand-soft text-white font-semibold text-base px-8">
              Cere Ofertă Gratuită
            </Button>
          </Link>
          <Link href="/servicii">
            <Button variant="outline" size="lg" className="border-border-default text-surface-white hover:bg-navy-800 text-base px-8">
              Vezi Serviciile
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
