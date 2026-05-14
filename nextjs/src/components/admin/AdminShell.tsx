"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createBrowserClient, isAdminLoggedIn } from "@/lib/pocketbase";
import { AdminSidebar } from "./AdminSidebar";
import { Toaster } from "react-hot-toast";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const pb = createBrowserClient();

    if (pathname === "/admin/login") {
      if (isAdminLoggedIn(pb)) {
        router.push("/admin");
        return;
      }
      setLoading(false);
      return;
    }

    if (!isAdminLoggedIn(pb)) {
      router.push("/admin/login");
      return;
    }

    setAuthorized(true);
    setLoading(false);
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-900 text-surface-white">
        Se încarcă...
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-surface-light">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-4 pb-20 md:p-8">{children}</main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            iconTheme: { primary: "#10B981", secondary: "#fff" },
          },
          error: {
            iconTheme: { primary: "#EF4444", secondary: "#fff" },
          },
        }}
      />
    </div>
  );
}
