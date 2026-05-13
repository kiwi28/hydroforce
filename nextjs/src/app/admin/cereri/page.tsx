"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import type { InquiryRecord, InquiryStatus } from "@/types";
import { INQUIRY_STATUS_LABELS, INQUIRY_STATUS_COLORS } from "@/types";
import { InquiryStatusBadge } from "@/components/admin/InquiryStatusBadge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const STATUS_FILTER_LABELS: Record<string, string> = {
  all: "Toate statusurile",
  nou: "Nou",
  vizualizat: "Vizualizat",
  programat: "Programat",
  finalizat: "Finalizat",
  ignorat: "Ignorat",
};

const ALL_STATUSES: InquiryStatus[] = [
  "nou",
  "vizualizat",
  "programat",
  "finalizat",
  "ignorat",
];

export default function AdminCereriPage() {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const filter = statusFilter !== "all" ? `status="${statusFilter}"` : "";
    const records = await pb.collection("inquiries").getFullList({
      filter,
      sort: "-created",
    });
    setInquiries(records as unknown as InquiryRecord[]);
  }, [pb, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = inquiries.filter((inq) =>
    search
      ? inq.name.toLowerCase().includes(search.toLowerCase()) ||
        inq.email.toLowerCase().includes(search.toLowerCase()) ||
        inq.message.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const updateStatus = async (id: string, status: InquiryStatus) => {
    await pb.collection("inquiries").update(id, { status });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Cereri Clienți</h1>
          <p className="text-sm text-text-muted mt-1">{inquiries.length} cereri</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Input
            placeholder="Caută..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-48"
          />
          <Select value={statusFilter} onValueChange={(value) => value !== null && setStatusFilter(value)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_FILTER_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status legend */}
      <div className="flex gap-4 mb-4 flex-wrap">
        {ALL_STATUSES.map((s) => {
          const count = inquiries.filter((i) => i.status === s).length;
          return (
            <div key={s} className="flex items-center gap-1.5">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: INQUIRY_STATUS_COLORS[s].border }}
              />
              <span className="text-xs text-text-secondary">
                {INQUIRY_STATUS_LABELS[s]} ({count})
              </span>
            </div>
          );
        })}
      </div>

      {/* Inquiry cards */}
      <div className="space-y-3">
        {filtered.map((inq) => (
          <div
            key={inq.id}
            className="rounded-xl border bg-white p-5 border-l-4"
            style={{
              borderLeftColor: INQUIRY_STATUS_COLORS[inq.status].border,
            }}
          >
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-navy-900">
                    {inq.name}
                  </span>
                  <InquiryStatusBadge status={inq.status} />
                </div>
                <p className="text-sm text-text-secondary truncate">
                  {inq.message}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  {inq.email} · {inq.phone}
                  {inq.images?.length
                    ? ` \u00b7 ${inq.images.length} poze`
                    : ""}
                  {" \u00b7 "}
                  {new Date(inq.created).toLocaleDateString("ro-RO", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div className="flex gap-2 shrink-0 flex-wrap">
                <Link href={`/admin/cereri/${inq.id}`}>
                  <Button variant="outline" size="sm">
                    Vezi
                  </Button>
                </Link>
                {inq.status === "nou" && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(inq.id, "vizualizat")}
                    style={{
                      backgroundColor: INQUIRY_STATUS_COLORS.vizualizat.border,
                      color: "#fff",
                    }}
                  >
                    Vizualizat
                  </Button>
                )}
                {inq.status !== "programat" &&
                  inq.status !== "finalizat" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(inq.id, "programat")}
                      className="bg-brand-blue text-white"
                    >
                      Programează
                    </Button>
                  )}
                {(inq.status === "programat" ||
                  inq.status === "vizualizat") && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(inq.id, "finalizat")}
                    className="bg-green-600 text-white"
                  >
                    Finalizează
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-text-muted py-8">
            Nu există cereri care să corespundă filtrului.
          </p>
        )}
      </div>
    </div>
  );
}
