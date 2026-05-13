"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./MobileNav";

const navLinks = [
  { href: "/", label: "Acasă" },
  { href: "/servicii", label: "Servicii" },
  { href: "/galerie", label: "Galerie" },
  { href: "/despre-noi", label: "Despre Noi" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border-light bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-md bg-gradient-to-br from-brand-blue to-brand-cyan" />
          <span className="text-lg font-bold text-navy-900 md:text-xl">HydroForce</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-base transition-colors ${
                pathname === href
                  ? "font-medium text-navy-900"
                  : "text-text-muted hover:text-navy-900"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <Link href="/contact" className="hidden md:block">
          <Button className="bg-brand-blue hover:bg-brand-soft text-white font-semibold">
            Solicită Ofertă
          </Button>
        </Link>

        <MobileNav />
      </div>
    </header>
  );
}
