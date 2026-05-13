import { getActiveRecords } from "@/lib/pocketbase";
import { POCKETBASE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface GalleryItem {
  id: string;
  title: string;
  before_image: string;
  after_image: string;
  description: string;
}

export default async function GaleriePage() {
  const items: GalleryItem[] = (await getActiveRecords("gallery_items")) as any;

  return (
    <div className="bg-white">
      <div className="bg-gradient-to-b from-navy-900 to-navy-800 px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-widest text-brand-cyan">Galerie</p>
        <h1 className="mt-2 text-3xl font-bold text-surface-white md:text-4xl">Înainte &amp; După</h1>
        <p className="mt-2 text-text-light">Rezultate reale ale lucrărilor noastre</p>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-16">
        {items.length === 0 && (
          <p className="text-center text-text-muted">Momentan nu există imagini în galerie.</p>
        )}
        <div className="grid gap-8 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border-light overflow-hidden"
            >
              <div className="grid grid-cols-2">
                <div className="relative">
                  <img
                    src={`${POCKETBASE_URL}/api/files/gallery_items/${item.id}/${item.before_image}`}
                    alt="Înainte"
                    className="h-60 w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    Înainte
                  </span>
                </div>
                <div className="relative">
                  <img
                    src={`${POCKETBASE_URL}/api/files/gallery_items/${item.id}/${item.after_image}`}
                    alt="După"
                    className="h-60 w-full object-cover"
                  />
                  <span className="absolute top-2 right-2 bg-brand-blue text-white text-xs px-2 py-1 rounded">
                    După
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-navy-900">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-text-muted mt-1">{item.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
