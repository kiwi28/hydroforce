import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/pocketbase";
import { POCKETBASE_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface ServiceDetail {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  images: string[];
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pb = createServerClient();

  let service: ServiceDetail;
  try {
    service = await pb
      .collection("services")
      .getFirstListItem(`slug="${slug}"`);
  } catch {
    notFound();
  }

  const imageUrl = (filename: string) =>
    `${POCKETBASE_URL}/api/files/services/${service.id}/${filename}`;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <Link href="/servicii" className="text-brand-blue text-sm hover:underline">
          &larr; &Icirc;napoi la Servicii
        </Link>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            {service.images?.[0] ? (
              <img
                src={imageUrl(service.images[0])}
                alt={service.name}
                className="rounded-2xl w-full object-cover"
              />
            ) : (
              <div className="rounded-2xl w-full h-64 bg-gradient-to-br from-navy-800 to-brand-blue flex items-center justify-center text-6xl">
                {service.icon || "\u{1F9F9}"}
              </div>
            )}
          </div>
          <div>
            <div className="text-4xl mb-2">{service.icon || "\u{1F9F9}"}</div>
            <h1 className="text-3xl font-bold text-navy-900">{service.name}</h1>
            <div
              className="mt-4 text-text-secondary text-sm leading-relaxed prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: service.description }}
            />
            <Link href="/contact">
              <Button className="mt-6 bg-brand-blue hover:bg-brand-soft text-white font-semibold">
                Solicită Ofertă
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
