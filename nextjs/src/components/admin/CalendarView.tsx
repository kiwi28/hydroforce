"use client";

import { useState, useMemo } from "react";
import type { CalendarEventRecord } from "@/types";
import {
  CALENDAR_EVENT_STATUS_COLORS,
  CALENDAR_EVENT_STATUS_LABELS,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";

const RO_MONTHS = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];

const RO_DAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];

interface CalendarViewProps {
  events: CalendarEventRecord[];
  onAddEvent: (
    data: Omit<CalendarEventRecord, "id" | "created" | "updated">
  ) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
}

interface NewEventForm {
  title: string;
  start: string;
  end: string;
  status: string;
  notes: string;
  client_name: string;
  client_phone: string;
}

const emptyForm: NewEventForm = {
  title: "",
  start: "",
  end: "",
  status: "programat",
  notes: "",
  client_name: "",
  client_phone: "",
};

export function CalendarView({
  events,
  onAddEvent,
  onDeleteEvent,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewEventForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { firstDayOffset, daysInMonth } = useMemo(() => {
    const first = new Date(year, month, 1);
    let dow = first.getDay() - 1;
    if (dow < 0) dow = 6; // Sunday → 6 (Romanian Monday-first)
    const days = new Date(year, month + 1, 0).getDate();
    return { firstDayOffset: dow, daysInMonth: days };
  }, [year, month]);

  const days = useMemo(() => {
    const result: Date[] = [];
    for (let i = 0; i < firstDayOffset; i++) {
      result.push(new Date(year, month, -firstDayOffset + i + 1));
    }
    for (let i = 1; i <= daysInMonth; i++) {
      result.push(new Date(year, month, i));
    }
    return result;
  }, [firstDayOffset, daysInMonth, year, month]);

  const getEventsForDay = (date: Date) => {
    const ds = date.toISOString().slice(0, 10);
    return events.filter((e) => e.start.startsWith(ds));
  };

  const selectedEvents = selectedDay
    ? getEventsForDay(new Date(selectedDay))
    : [];

  // Group events into non-overlapping rows for stacking display
  const findOverlapGroups = (dayEvents: CalendarEventRecord[]) => {
    const sorted = [...dayEvents].sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    const groups: CalendarEventRecord[][] = [];
    for (const evt of sorted) {
      let placed = false;
      for (const group of groups) {
        const lastInGroup = group[group.length - 1]!;
        if (evt.start >= lastInGroup.end) {
          group.push(evt);
          placed = true;
          break;
        }
      }
      if (!placed) groups.push([evt]);
    }
    return groups;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const statusKey = form.status as keyof typeof CALENDAR_EVENT_STATUS_COLORS;
    await onAddEvent({
      title: form.title,
      start: form.start,
      end: form.end,
      status: form.status as CalendarEventRecord["status"],
      color: CALENDAR_EVENT_STATUS_COLORS[statusKey] || "#0584EB",
      inquiry_id: "",
      notes: form.notes,
      client_name: form.client_name,
      client_phone: form.client_phone,
    });
    setForm(emptyForm);
    setShowForm(false);
    setSubmitting(false);
  };

  const prevMonth = () =>
    setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () =>
    setCurrentDate(new Date(year, month + 1, 1));

  const today = new Date().toDateString();

  return (
    <div className="flex gap-6 flex-col lg:flex-row">
      {/* Calendar grid */}
      <div className="flex-1 bg-white rounded-2xl border border-border-light p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-navy-900">
            {RO_MONTHS[month]} {year}
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={prevMonth}>
              ←
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              →
            </Button>
            <Button
              size="sm"
              className="bg-brand-blue text-white"
              onClick={() => setShowForm(true)}
            >
              + Adaugă
            </Button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 text-center">
          {RO_DAYS.map((d) => (
            <div
              key={d}
              className="py-2 text-xs font-semibold text-text-muted"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 text-sm border-t border-border-light">
          {days.map((date, idx) => {
            const ds = date.toISOString().slice(0, 10);
            const dayEvents = getEventsForDay(date);
            const isCurrentMonth = date.getMonth() === month;
            const isSelected = ds === selectedDay;
            const isToday = date.toDateString() === today;
            const overlapGroups = findOverlapGroups(dayEvents);

            return (
              <div
                key={idx}
                className={`min-h-[60px] border-b border-r border-border-light p-1 cursor-pointer hover:bg-surface-light transition-colors ${
                  isSelected
                    ? "bg-brand-blue/5 ring-1 ring-brand-blue"
                    : ""
                } ${!isCurrentMonth ? "opacity-30" : ""}`}
                onClick={() => {
                  setSelectedDay(ds);
                  setShowForm(false);
                }}
              >
                <span
                  className={`text-xs inline-flex items-center justify-center ${
                    isToday
                      ? "bg-brand-blue text-white rounded-full w-5 h-5"
                      : "text-text-secondary"
                  }`}
                >
                  {date.getDate()}
                </span>
                <div className="mt-1 space-y-0.5">
                  {overlapGroups.map((group, gi) =>
                    group.map((evt) => (
                      <div
                        key={evt.id}
                        className="h-1.5 rounded-full"
                        style={{
                          backgroundColor: evt.color,
                          width: `${Math.max(30, 100 / group.length)}%`,
                        }}
                        title={`${evt.title} (${evt.start.slice(11, 16)}–${evt.end.slice(11, 16)})`}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side panel */}
      <div className="w-full lg:w-80 shrink-0">
        {/* Add event form */}
        {showForm && (
          <Card className="p-5 border-border-light">
            <h3 className="font-bold text-navy-900 mb-4">Eveniment Nou</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <Label className="text-xs">Titlu</Label>
                <Input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Client (opțional)</Label>
                <Input
                  value={form.client_name}
                  onChange={(e) =>
                    setForm({ ...form, client_name: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Telefon (opțional)</Label>
                <Input
                  value={form.client_phone}
                  onChange={(e) =>
                    setForm({ ...form, client_phone: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Start</Label>
                <Input
                  type="datetime-local"
                  value={form.start}
                  onChange={(e) =>
                    setForm({ ...form, start: e.target.value })
                  }
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Sfârșit</Label>
                <Input
                  type="datetime-local"
                  value={form.end}
                  onChange={(e) =>
                    setForm({ ...form, end: e.target.value })
                  }
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    v !== null && setForm({ ...form, status: v })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CALENDAR_EVENT_STATUS_LABELS).map(
                      ([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Note</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-brand-blue text-white flex-1"
                >
                  {submitting ? "Se salvează..." : "Salvează"}
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Anulează
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Selected day events */}
        {!showForm && selectedDay && (
          <Card className="p-5 border-border-light">
            <h3 className="font-bold text-navy-900 mb-4">
              {new Date(selectedDay).toLocaleDateString("ro-RO", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h3>
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-text-muted">Niciun eveniment</p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-lg p-3 text-sm"
                    style={{
                      backgroundColor: evt.color + "15",
                      borderLeft: `3px solid ${evt.color}`,
                    }}
                  >
                    <p className="font-semibold text-navy-900">
                      {evt.title}
                    </p>
                    <p className="text-xs text-text-muted">
                      {evt.start.slice(11, 16)} —{" "}
                      {evt.end.slice(11, 16)}
                    </p>
                    {evt.client_name && (
                      <p className="text-xs text-text-muted">
                        {evt.client_name}
                        {evt.client_phone && ` · ${evt.client_phone}`}
                      </p>
                    )}
                    {evt.notes && (
                      <p className="text-xs text-text-secondary mt-1">
                        {evt.notes}
                      </p>
                    )}
                    <span
                      className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold mt-1"
                      style={{
                        backgroundColor: evt.color + "30",
                        color: evt.color,
                      }}
                    >
                      {CALENDAR_EVENT_STATUS_LABELS[evt.status]}
                    </span>
                    <button
                      onClick={() => onDeleteEvent(evt.id)}
                      className="block text-[10px] text-red-500 hover:text-red-700 mt-1"
                    >
                      Șterge
                    </button>
                  </div>
                ))}
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              className="mt-4"
              onClick={() => setShowForm(true)}
            >
              + Eveniment Nou
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
