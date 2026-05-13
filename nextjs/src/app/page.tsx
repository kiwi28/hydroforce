import { Hero } from "@/components/landing/Hero";
import { ServicePreview } from "@/components/landing/ServicePreview";
import { PricingSection } from "@/components/landing/PricingSection";
import { TestimonialSection } from "@/components/landing/TestimonialSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { getActiveRecords } from "@/lib/pocketbase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, pricingCards, testimonials, faqs] = await Promise.all([
    getActiveRecords("services"),
    getActiveRecords("pricing_cards"),
    getActiveRecords("testimonials"),
    getActiveRecords("faq"),
  ]);

  return (
    <>
      <Hero />
      <ServicePreview services={services as any[]} />
      <PricingSection cards={pricingCards as any[]} />
      <TestimonialSection testimonials={testimonials as any[]} />
      <FaqSection faqs={faqs as any[]} />
    </>
  );
}
