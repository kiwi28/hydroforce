"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/pocketbase";
import { Button } from "@/components/ui/button";

const contentLinks = [
  { href: "/admin/servicii", label: "Servicii" },
  { href: "/admin/preturi", label: "Prețuri" },
  { href: "/admin/galerie", label: "Galerie" },
  { href: "/admin/testimoniale", label: "Testimoniale" },
  { href: "/admin/faq", label: "FAQ" },
];

const operationalLinks = [
  { href: "/admin/cereri", label: "Cereri" },
  { href: "/admin/calendar", label: "Calendar" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    const pb = createBrowserClient();
    pb.authStore.clear();
    router.push("/admin/login");
  };

  const linkClass = (href: string) =>
    `block px-3 py-2 rounded-md text-sm transition-colors ${
      pathname.startsWith(href)
        ? "bg-navy-800 text-white border-l-2 border-brand-blue"
        : "text-text-light hover:text-white hover:bg-navy-800"
    }`;

  return (
    <aside className="hidden w-56 shrink-0 bg-navy-900 px-3 py-6 md:flex md:flex-col">
      <Link href="/admin" className="mb-6 px-3">
        <span className="text-lg font-bold text-white">HydroForce</span>
        <span className="ml-2 rounded bg-brand-blue/20 px-1.5 py-0.5 text-[10px] text-brand-cyan">
          ADMIN
        </span>
      </Link>

      <nav className="flex flex-col gap-1">
        <p className="mb-1 px-3 text-[10px] uppercase tracking-wider text-text-muted">
          Conținut
        </p>
        {contentLinks.map(({ href, label }) => (
          <Link key={href} href={href} className={linkClass(href)}>
            {label}
          </Link>
        ))}
      </nav>

      <nav className="mt-4 flex flex-col gap-1 border-t border-navy-800 pt-4">
        <p className="mb-1 px-3 text-[10px] uppercase tracking-wider text-text-muted">
          Operațional
        </p>
        {operationalLinks.map(({ href, label }) => (
          <Link key={href} href={href} className={linkClass(href)}>
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-4">
        <Link href="/" className={linkClass("/")}>
          ← Vezi site-ul
        </Link>
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full mt-2 text-text-light hover:text-white justify-start text-sm"
        >
          Delogare
        </Button>
      </div>
    </aside>
  );
}
