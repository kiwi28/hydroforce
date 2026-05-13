import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FaqSectionProps {
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
}

export function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <section className="bg-surface-light px-4 py-16 md:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm uppercase tracking-widest text-brand-blue">FAQ</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-900 md:text-4xl">Întrebări Frecvente</h2>
        <Accordion type="single" collapsible className="mt-10 text-left">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} className="border-border-light">
              <AccordionTrigger className="text-navy-900 font-semibold text-left text-sm">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-text-secondary text-sm">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
