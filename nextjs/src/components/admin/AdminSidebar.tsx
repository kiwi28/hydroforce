"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/pocketbase";
import { Button } from "@/components/ui/button";

const contentLinks = [
  { href: "/admin/servicii", label: "Servicii", short: "Serv" },
  { href: "/admin/preturi", label: "Prețuri", short: "Preț" },
  { href: "/admin/galerie", label: "Galerie", short: "Gal" },
  { href: "/admin/testimoniale", label: "Testimoniale", short: "Test" },
  { href: "/admin/faq", label: "FAQ", short: "FAQ" },
];

const operationalLinks = [
  { href: "/admin/cereri", label: "Cereri", short: "Cereri" },
  { href: "/admin/calendar", label: "Calendar", short: "Cal" },
];

const allLinks = [...contentLinks, ...operationalLinks];

const mobileIcons: Record<string, string> = {
  "/admin/servicii": "🔧",
  "/admin/preturi": "💰",
  "/admin/galerie": "🖼️",
  "/admin/testimoniale": "⭐",
  "/admin/faq": "❓",
  "/admin/cereri": "📋",
  "/admin/calendar": "📅",
};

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
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 bg-navy-900 px-3 py-6 md:flex md:flex-col h-screen overflow-y-auto">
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

      {/* Mobile bottom nav bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-navy-800 bg-navy-900 px-1 py-1.5 md:hidden">
        {allLinks.map(({ href, short }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[10px] transition-colors ${
              pathname.startsWith(href)
                ? "text-brand-blue"
                : "text-text-muted"
            }`}
          >
            <span className="text-sm">{mobileIcons[href] || "•"}</span>
            <span>{short}</span>
          </Link>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[10px] text-text-muted"
        >
          <span className="text-sm">🚪</span>
          <span>Ieși</span>
        </button>
      </nav>
    </>
  );
}
