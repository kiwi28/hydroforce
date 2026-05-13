"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "/", label: "Acasă" },
  { href: "/servicii", label: "Servicii" },
  { href: "/galerie", label: "Galerie" },
  { href: "/despre-noi", label: "Despre Noi" },
  { href: "/contact", label: "Contact" },
];

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" aria-label="Meniu" />}
        className="md:hidden"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </SheetTrigger>
      <SheetContent side="right" className="w-72 pt-12">
        <nav className="flex flex-col gap-4">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`text-lg transition-colors ${
                pathname === href
                  ? "font-semibold text-brand-blue"
                  : "text-text-secondary hover:text-navy-900"
              }`}
            >
              {label}
            </Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className="mt-2">
            <Button className="w-full bg-brand-blue text-white font-semibold">
              Solicită Ofertă
            </Button>
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
