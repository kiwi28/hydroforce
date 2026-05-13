import Link from "next/link";
import { BUSINESS_NAME, BUSINESS_PHONE, BUSINESS_EMAIL, BUSINESS_LOCATION } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-navy-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h3 className="mb-2 text-lg font-bold">{BUSINESS_NAME}</h3>
            <p className="text-text-light text-sm">Curățenie profesională prin presiune</p>
            <p className="text-text-light text-sm">{BUSINESS_LOCATION}</p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-border-default">Linkuri</h4>
            <nav className="flex flex-col gap-1 text-sm text-text-light">
              <Link href="/servicii" className="hover:text-white transition-colors">Servicii</Link>
              <Link href="/galerie" className="hover:text-white transition-colors">Galerie</Link>
              <Link href="/despre-noi" className="hover:text-white transition-colors">Despre Noi</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
            </nav>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-border-default">Contact</h4>
            <p className="text-sm text-text-light">{BUSINESS_PHONE}</p>
            <p className="text-sm text-text-light">{BUSINESS_EMAIL}</p>
            <p className="text-sm text-text-light">{BUSINESS_LOCATION}</p>
          </div>
        </div>
        <div className="mt-10 border-t border-navy-800 pt-6 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} {BUSINESS_NAME}. Toate drepturile rezervate.
        </div>
      </div>
    </footer>
  );
}
