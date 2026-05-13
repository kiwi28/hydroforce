import type { InquiryStatus } from "@/types";
import { INQUIRY_STATUS_LABELS, INQUIRY_STATUS_COLORS } from "@/types";

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  const colors = INQUIRY_STATUS_COLORS[status];
  return (
    <span
      className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {INQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
