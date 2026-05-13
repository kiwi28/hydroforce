import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PricingSectionProps {
  cards: Array<{
    id: string;
    name: string;
    price: number;
    features: string[];
    highlighted: boolean;
  }>;
}

export function PricingSection({ cards }: PricingSectionProps) {
  return (
    <section className="bg-surface-light px-4 py-16 md:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-sm uppercase tracking-widest text-brand-blue">Prețuri</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-900 md:text-4xl">Pachete &amp; Tarife</h2>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`relative rounded-2xl bg-white p-8 text-left border ${
                card.highlighted
                  ? "border-brand-blue shadow-lg ring-1 ring-brand-blue"
                  : "border-border-light"
              }`}
            >
              {card.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-blue px-4 py-1 text-xs font-semibold text-white">
                  POPULAR
                </span>
              )}
              <p className={`text-sm font-medium ${card.highlighted ? "text-brand-blue" : "text-text-muted"}`}>
                {card.name} {card.highlighted && "⭐"}
              </p>
              <p className="mt-2 text-4xl font-extrabold text-navy-900">
                {card.price.toLocaleString("ro-RO")}{" "}
                <span className="text-sm font-normal text-text-muted">RON</span>
              </p>
              <ul className="mt-5 space-y-2">
                {(card.features || []).map((feat: string, i: number) => (
                  <li key={i} className="text-sm text-text-secondary">
                    ✓ {feat}
                  </li>
                ))}
              </ul>
              <Link href="/contact">
                <Button
                  className={`mt-6 w-full font-semibold ${
                    card.highlighted
                      ? "bg-brand-blue hover:bg-brand-soft text-white"
                      : "bg-surface-light text-brand-blue hover:bg-border-light"
                  }`}
                >
                  Alege
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
