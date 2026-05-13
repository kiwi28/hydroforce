import Link from "next/link";
import { getActiveRecords } from "@/lib/pocketbase";
import { POCKETBASE_URL } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  icon: string;
  images: string[];
}

export default async function ServiciiPage() {
  const services: ServiceItem[] = (await getActiveRecords("services")) as any;

  return (
    <div className="bg-white">
      <div className="bg-gradient-to-b from-navy-900 to-navy-800 px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-widest text-brand-cyan">Servicii</p>
        <h1 className="mt-2 text-3xl font-bold text-surface-white md:text-4xl">Ce Oferim</h1>
        <p className="mt-2 text-text-light">Alege serviciul de care ai nevoie</p>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <Link key={svc.id} href={`/servicii/${svc.slug}`}>
              <Card className="h-full border-border-light hover:border-brand-blue hover:shadow-md transition-all">
                {svc.images?.[0] ? (
                  <img
                    src={`${POCKETBASE_URL}/api/files/services/${svc.id}/${svc.images[0]}`}
                    alt={svc.name}
                    className="h-48 w-full object-cover rounded-t-xl"
                  />
                ) : (
                  <div className="h-48 w-full bg-gradient-to-br from-navy-800 to-brand-blue rounded-t-xl flex items-center justify-center text-4xl">
                    {svc.icon || "🧹"}
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="text-2xl mb-1">{svc.icon || "🧹"}</div>
                  <h2 className="text-lg font-bold text-navy-900">{svc.name}</h2>
                  <p className="mt-1 text-sm text-text-muted">{svc.short_description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        {services.length === 0 && (
          <p className="text-center text-text-muted py-12">
            Momentan nu există servicii disponibile.
          </p>
        )}
      </div>
    </div>
  );
}
