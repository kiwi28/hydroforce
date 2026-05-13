import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "HydroForce — Curățenie Profesională prin Presiune | Iași",
    template: "%s | HydroForce",
  },
  description:
    "Servicii profesionale de curățenie prin presiune în Iași — pavaje, fațade, acoperișuri, panouri solare. Solicită o ofertă gratuită!",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
        <Nav />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
