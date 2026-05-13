// PocketBase collection record types
export interface ServiceRecord {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  icon: string;
  images: string[];
  order: number;
  active: boolean;
  created: string;
  updated: string;
}

export interface PricingCardRecord {
  id: string;
  name: string;
  price: number;
  features: string[];
  highlighted: boolean;
  order: number;
  active: boolean;
  created: string;
  updated: string;
}

export interface TestimonialRecord {
  id: string;
  client_name: string;
  text: string;
  rating: number;
  avatar: string;
  order: number;
  active: boolean;
  created: string;
  updated: string;
}

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  order: number;
  active: boolean;
  created: string;
  updated: string;
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  service_id: string;
  before_image: string;
  after_image: string;
  description: string;
  order: number;
  active: boolean;
  created: string;
  updated: string;
}

export type InquiryStatus = "nou" | "vizualizat" | "programat" | "finalizat" | "ignorat";

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  images: string[];
  status: InquiryStatus;
  created: string;
  updated: string;
}

export type CalendarEventStatus = "programat" | "in-progres" | "finalizat" | "anulat";

export interface CalendarEventRecord {
  id: string;
  title: string;
  start: string;
  end: string;
  status: CalendarEventStatus;
  color: string;
  inquiry_id: string;
  notes: string;
  client_name: string;
  client_phone: string;
  created: string;
  updated: string;
}

// Status label/color maps
export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  nou: "Nou",
  vizualizat: "Vizualizat",
  programat: "Programat",
  finalizat: "Finalizat",
  ignorat: "Ignorat",
};

export const INQUIRY_STATUS_COLORS: Record<InquiryStatus, { bg: string; text: string; border: string }> = {
  nou: { bg: "#FEF3C7", text: "#D97706", border: "#F59E0B" },
  vizualizat: { bg: "#DBEAFE", text: "#2563EB", border: "#3B82F6" },
  programat: { bg: "#E0ECFF", text: "#0584EB", border: "#0584EB" },
  finalizat: { bg: "#D1FAE5", text: "#059669", border: "#10B981" },
  ignorat: { bg: "#F3F4F6", text: "#6B7280", border: "#9CA3AF" },
};

export const CALENDAR_EVENT_STATUS_COLORS: Record<CalendarEventStatus, string> = {
  programat: "#0584EB",
  "in-progres": "#F59E0B",
  finalizat: "#10B981",
  anulat: "#EF4444",
};

export const CALENDAR_EVENT_STATUS_LABELS: Record<CalendarEventStatus, string> = {
  programat: "Programat",
  "in-progres": "În Progres",
  finalizat: "Finalizat",
  anulat: "Anulat",
};
