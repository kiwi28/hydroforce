import {
  BUSINESS_PHONE,
  BUSINESS_EMAIL,
  BUSINESS_LOCATION,
} from "@/lib/constants";

const contactItems = [
  {
    icon: "📞",
    label: "Telefon",
    value: BUSINESS_PHONE,
    href: `tel:${BUSINESS_PHONE.replace(/\s/g, "")}`,
  },
  {
    icon: "💬",
    label: "WhatsApp",
    value: "Deschide chat-ul",
    href: `https://wa.me/40${BUSINESS_PHONE.replace(/\s/g, "").replace(/^0/, "")}`,
  },
  {
    icon: "📧",
    label: "Email",
    value: BUSINESS_EMAIL,
    href: `mailto:${BUSINESS_EMAIL}`,
  },
];

export function ContactInfo() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-navy-900">Contactează-ne Direct</h2>
      {contactItems.map((item) => (
        <a
          key={item.label}
          href={item.href}
          className="flex items-center gap-3 rounded-xl border border-border-light bg-white p-4 hover:border-brand-blue transition-colors"
        >
          <span className="text-2xl">{item.icon}</span>
          <div>
            <p className="text-xs text-text-muted">{item.label}</p>
            <p className="font-semibold text-brand-blue">{item.value}</p>
          </div>
        </a>
      ))}
      <div className="flex items-center gap-3 rounded-xl border border-border-light bg-white p-4">
        <span className="text-2xl">📍</span>
        <div>
          <p className="text-xs text-text-muted">Locație</p>
          <p className="font-medium text-text-secondary">{BUSINESS_LOCATION}</p>
        </div>
      </div>
      <div className="h-48 rounded-xl border border-border-light bg-surface-light flex items-center justify-center text-text-muted text-sm">
        🗺️ Google Maps Embed
      </div>
    </div>
  );
}
