interface TestimonialSectionProps {
  testimonials: Array<{
    id: string;
    client_name: string;
    text: string;
    rating: number;
  }>;
}

export function TestimonialSection({ testimonials }: TestimonialSectionProps) {
  return (
    <section className="bg-white px-4 py-16 md:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-sm uppercase tracking-widest text-brand-blue">Testimoniale</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-900 md:text-4xl">Ce Spun Clienții</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-xl bg-surface-light p-6 text-left border-l-4 border-brand-blue"
            >
              <div className="mb-2 text-brand-blue">
                {"★".repeat(t.rating)}
                {"☆".repeat(5 - t.rating)}
              </div>
              <p className="text-sm text-text-secondary italic">&ldquo;{t.text}&rdquo;</p>
              <p className="mt-3 text-sm font-semibold text-navy-900">— {t.client_name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
