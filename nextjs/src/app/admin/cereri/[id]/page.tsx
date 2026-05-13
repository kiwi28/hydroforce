"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/pocketbase";
import type { InquiryRecord, InquiryStatus, CalendarEventStatus } from "@/types";
import {
  INQUIRY_STATUS_LABELS,
  CALENDAR_EVENT_STATUS_COLORS,
} from "@/types";
import { InquiryStatusBadge } from "@/components/admin/InquiryStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { POCKETBASE_URL } from "@/lib/constants";

export default function InquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const [inquiry, setInquiry] = useState<InquiryRecord | null>(null);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [eventNotes, setEventNotes] = useState("");
  const pb = createBrowserClient();

  useEffect(() => {
    if (!id) return;
    pb.collection("inquiries")
      .getOne(id)
      .then((r) => setInquiry(r as unknown as InquiryRecord))
      .catch(() => router.push("/admin/cereri"));
  }, [id, pb, router]);

  const updateStatus = async (status: InquiryStatus) => {
    if (!id) return;
    await pb.collection("inquiries").update(id, { status });
    setInquiry((prev) => (prev ? { ...prev, status } : null));
  };

  const handleSchedule = async () => {
    if (!inquiry || !eventStart || !eventEnd || !id) return;
    await pb.collection("calendar_events").create({
      title: `${inquiry.name} — ${inquiry.message.slice(0, 50)}`,
      start: eventStart,
      end: eventEnd,
      status: "programat" as CalendarEventStatus,
      color: CALENDAR_EVENT_STATUS_COLORS.programat,
      inquiry_id: id,
      notes: eventNotes,
      client_name: inquiry.name,
      client_phone: inquiry.phone,
    });
    await pb.collection("inquiries").update(id, {
      status: "programat" as InquiryStatus,
    });
    router.push("/admin/calendar");
  };

  if (!inquiry) {
    return <p className="p-8 text-text-muted">Se încarcă...</p>;
  }

  return (
    <div>
      <Link href="/admin/cereri" className="text-brand-blue text-sm hover:underline">
        ← Înapoi la Cereri
      </Link>

      <div className="mt-4 bg-white rounded-2xl border border-border-light p-6">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-2xl font-bold text-navy-900">{inquiry.name}</h1>
          <InquiryStatusBadge status={inquiry.status} />
        </div>

        <div className="grid gap-4 text-sm text-text-secondary">
          <div>
            <span className="font-semibold">Email:</span> {inquiry.email}
          </div>
          <div>
            <span className="font-semibold">Telefon:</span> {inquiry.phone}
          </div>
          <div>
            <span className="font-semibold">Data:</span>{" "}
            {new Date(inquiry.created).toLocaleDateString("ro-RO", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
          <div>
            <span className="font-semibold">Mesaj:</span>
            <p className="mt-1 whitespace-pre-wrap">{inquiry.message}</p>
          </div>

          {inquiry.images?.length > 0 && (
            <div>
              <span className="font-semibold">
                Poze ({inquiry.images.length}):
              </span>
              <div className="flex gap-2 mt-2 flex-wrap">
                {inquiry.images.map((img, i) => (
                  <img
                    key={i}
                    src={`${POCKETBASE_URL}/api/files/inquiries/${inquiry.id}/${img}`}
                    alt={`Poza ${i + 1}`}
                    className="h-32 w-32 object-cover rounded-lg"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-2 flex-wrap">
          <Select
            value={inquiry.status}
            onValueChange={(v) => v !== null && updateStatus(v as InquiryStatus)}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map(
                (s) => (
                  <SelectItem key={s} value={s}>
                    {INQUIRY_STATUS_LABELS[s]}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>

          {inquiry.status !== "programat" &&
            inquiry.status !== "finalizat" && (
              <Button
                onClick={() => setScheduleMode(!scheduleMode)}
                className="bg-brand-blue text-white"
              >
                {scheduleMode ? "Anulează" : "Programează"}
              </Button>
            )}
        </div>

        {scheduleMode && (
          <div className="mt-6 border-t border-border-light pt-6 space-y-4">
            <h3 className="font-bold text-navy-900">Programare Nouă</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Data și ora început</Label>
                <Input
                  type="datetime-local"
                  value={eventStart}
                  onChange={(e) => setEventStart(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Data și ora sfârșit</Label>
                <Input
                  type="datetime-local"
                  value={eventEnd}
                  onChange={(e) => setEventEnd(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Note</Label>
              <Textarea
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                rows={2}
                className="mt-1"
              />
            </div>
            <Button
              onClick={handleSchedule}
              className="bg-brand-blue text-white"
            >
              Confirmă Programarea
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
