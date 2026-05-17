import { getActiveRecords } from "@/lib/pocketbase";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";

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
        <GalleryLightbox items={items} />
      </div>
    </div>
  );
}
