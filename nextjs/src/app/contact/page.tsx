import { ContactForm } from "@/components/contact/ContactForm";
import { ContactInfo } from "@/components/contact/ContactInfo";

export default function ContactPage() {
  return (
    <div className="bg-white">
      <div className="bg-gradient-to-b from-navy-900 to-navy-800 px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-widest text-brand-cyan">Contact</p>
        <h1 className="mt-2 text-3xl font-bold text-surface-white md:text-4xl">
          Solicită o Ofertă Gratuită
        </h1>
        <p className="mt-2 text-text-light">
          Completează formularul și te contactăm în 24h
        </p>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-3">
            <ContactForm />
          </div>
          <div className="md:col-span-2">
            <ContactInfo />
          </div>
        </div>
      </div>
    </div>
  );
}
