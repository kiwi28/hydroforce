import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

interface ServicePreviewProps {
  services: Array<{
    id: string;
    name: string;
    slug: string;
    short_description: string;
    icon: string;
  }>;
}

export function ServicePreview({ services }: ServicePreviewProps) {
  return (
    <section className="bg-white px-4 py-16 md:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-sm uppercase tracking-widest text-brand-blue">Ce Oferim</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-900 md:text-4xl">Serviciile Noastre</h2>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {services.map((svc) => (
            <Link key={svc.id} href={`/servicii/${svc.slug}`}>
              <Card className="border-border-light hover:border-brand-blue hover:shadow-md transition-all group h-full">
                <CardContent className="p-5 text-center">
                  <div className="text-3xl mb-2">{svc.icon || "🧹"}</div>
                  <h3 className="font-semibold text-navy-900 group-hover:text-brand-blue transition-colors">
                    {svc.name}
                  </h3>
                  <p className="text-xs text-text-muted mt-1">{svc.short_description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <Link
          href="/servicii"
          className="mt-8 inline-block text-brand-blue font-semibold border-b-2 border-brand-blue pb-0.5 hover:text-brand-soft transition-colors"
        >
          Vezi toate serviciile →
        </Link>
      </div>
    </section>
  );
}
