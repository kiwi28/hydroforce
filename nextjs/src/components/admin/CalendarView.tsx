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
import { DateTimeInput } from "@/components/shared/DateTimeInput";
import toast from "react-hot-toast";

const RO_MONTHS = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];

const RO_DAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];

function toLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayLocal(): string {
  return toLocalDate(new Date());
}

interface CalendarViewProps {
  events: CalendarEventRecord[];
  onAddEvent: (
    data: Omit<CalendarEventRecord, "id" | "created" | "updated">
  ) => Promise<void>;
  onUpdateEvent: (id: string, data: Partial<CalendarEventRecord>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
}

const EVENT_COLORS = [
  "#0584EB", "#3B82F6", "#6366F1", "#8B5CF6",
  "#10B981", "#F59E0B", "#EF4444", "#EC4899",
  "#14B8A6", "#F97316", "#84CC16", "#06B6D4",
];

function randomColor(): string {
  return EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)]!;
}

interface NewEventForm {
  title: string;
  start: string;
  end: string;
  status: string;
  color: string;
  notes: string;
  client_name: string;
  client_phone: string;
}

const emptyForm: NewEventForm = {
  title: "",
  start: "",
  end: "",
  status: "programat",
  color: EVENT_COLORS[0]!,
  notes: "",
  client_name: "",
  client_phone: "",
};

function normalizeDate(d: string): string {
  // PocketBase stores "2026-05-14 13:30:00.000Z" — normalize to "2026-05-14T13:30:00"
  return d.replace(" ", "T").slice(0, 19);
}

function eventToForm(evt: CalendarEventRecord): NewEventForm {
  return {
    title: evt.title,
    start: normalizeDate(evt.start),
    end: normalizeDate(evt.end),
    status: evt.status,
    color: evt.color || EVENT_COLORS[0]!,
    notes: evt.notes || "",
    client_name: evt.client_name || "",
    client_phone: evt.client_phone || "",
  };
}

export function CalendarView({
  events,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NewEventForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { firstDayOffset, daysInMonth } = useMemo(() => {
    const first = new Date(year, month, 1);
    let dow = first.getDay() - 1;
    if (dow < 0) dow = 6;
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
    const ds = toLocalDate(date);
    return events.filter((e) => {
      const evtStart = e.start.slice(0, 10);
      const evtEnd = e.end.slice(0, 10);
      return ds >= evtStart && ds <= evtEnd;
    });
  };

  const selectedEvents = selectedDay
    ? getEventsForDay(new Date(selectedDay))
    : [];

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

  const handleEdit = (evt: CalendarEventRecord) => {
    setEditingId(evt.id);
    setForm(eventToForm(evt));
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateEvent(editingId, {
          title: form.title,
          start: form.start,
          end: form.end,
          status: form.status as CalendarEventRecord["status"],
          color: form.color,
          notes: form.notes,
          client_name: form.client_name,
          client_phone: form.client_phone,
        });
        toast.success("Eveniment actualizat!");
      } else {
        await onAddEvent({
          title: form.title,
          start: form.start,
          end: form.end,
          status: form.status as CalendarEventRecord["status"],
          color: form.color,
          inquiry_id: "",
          notes: form.notes,
          client_name: form.client_name,
          client_phone: form.client_phone,
        });
        toast.success("Eveniment adăugat!");
      }
      setForm(emptyForm);
      setShowForm(false);
      setEditingId(null);
    } catch {
      toast.error("A apărut o eroare.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const today = todayLocal();

  return (
    <div className="flex gap-6 flex-col lg:flex-row">
      {/* Calendar grid */}
      <div className="flex-1 bg-white rounded-2xl border border-border-light p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-navy-900">
            {RO_MONTHS[month]} {year}
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={prevMonth}>←</Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>→</Button>
            <Button size="sm" className="bg-brand-blue text-white" onClick={() => { setEditingId(null); setForm({ ...emptyForm, color: randomColor() }); setShowForm(true); }}>
              + Adaugă
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center">
          {RO_DAYS.map((d) => (
            <div key={d} className="py-2 text-xs font-semibold text-text-muted">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 text-sm border-t border-border-light">
          {days.map((date, idx) => {
            const ds = toLocalDate(date);
            const dayEvents = getEventsForDay(date);
            const isCurrentMonth = date.getMonth() === month;
            const isSelected = ds === selectedDay;
            const isToday = toLocalDate(date) === today;
            const overlapGroups = findOverlapGroups(dayEvents);

            return (
              <div
                key={idx}
                className={`min-h-[60px] border-b border-r border-border-light p-1 cursor-pointer hover:bg-surface-light transition-colors ${
                  isSelected ? "bg-brand-blue/5 ring-1 ring-brand-blue" : ""
                } ${!isCurrentMonth ? "opacity-30" : ""}`}
                onClick={() => { setSelectedDay(ds); setShowForm(false); setEditingId(null); }}
              >
                <span className={`text-xs inline-flex items-center justify-center ${
                  isToday ? "bg-brand-blue text-white rounded-full w-5 h-5" : "text-text-secondary"
                }`}>
                  {date.getDate()}
                </span>
                <div className="mt-1 space-y-0.5">
                  {overlapGroups.map((group) =>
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
        {showForm && (
          <Card className="p-5 border-border-light">
            <h3 className="font-bold text-navy-900 mb-4">
              {editingId ? "Editează Eveniment" : "Eveniment Nou"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <Label className="text-xs">Titlu</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Client (opțional)</Label>
                <Input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Telefon (opțional)</Label>
                <Input value={form.client_phone} onChange={(e) => setForm({ ...form, client_phone: e.target.value })} className="mt-1" />
              </div>
              <DateTimeInput label="Start" value={form.start} onChange={(v) => setForm({ ...form, start: v })} />
              <DateTimeInput label="Sfârșit" value={form.end} onChange={(v) => setForm({ ...form, end: v })} />
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={(v) => v !== null && setForm({ ...form, status: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CALENDAR_EVENT_STATUS_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Culoare</Label>
                <div className="flex gap-1.5 mt-1 flex-wrap">
                  {EVENT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={`h-6 w-6 rounded-full border-2 transition-all ${form.color === c ? "border-navy-900 scale-125" : "border-transparent hover:scale-110"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs">Note</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="mt-1" />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={submitting} className="bg-brand-blue text-white flex-1">
                  {submitting ? "Se salvează..." : editingId ? "Actualizează" : "Salvează"}
                </Button>
                <Button variant="outline" type="button" onClick={handleCancel}>Anulează</Button>
              </div>
            </form>
          </Card>
        )}

        {!showForm && selectedDay && (
          <Card className="p-5 border-border-light">
            <h3 className="font-bold text-navy-900 mb-4">
              {new Date(selectedDay + "T12:00:00").toLocaleDateString("ro-RO", {
                weekday: "long", day: "numeric", month: "long",
              })}
            </h3>
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-text-muted">Niciun eveniment</p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map((evt) => (
                  <div key={evt.id} className="rounded-lg p-3 text-sm" style={{ backgroundColor: evt.color + "15", borderLeft: `3px solid ${evt.color}` }}>
                    <p className="font-semibold text-navy-900">{evt.title}</p>
                    <p className="text-xs text-text-muted">{evt.start.slice(11, 16)} — {evt.end.slice(11, 16)}</p>
                    {evt.client_name && (
                      <p className="text-xs text-text-muted">{evt.client_name}{evt.client_phone && ` · ${evt.client_phone}`}</p>
                    )}
                    {evt.notes && <p className="text-xs text-text-secondary mt-1">{evt.notes}</p>}
                    <span className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold mt-1" style={{ backgroundColor: evt.color + "30", color: evt.color }}>
                      {CALENDAR_EVENT_STATUS_LABELS[evt.status]}
                    </span>
                    <div className="flex gap-2 mt-1.5">
                      <button onClick={() => handleEdit(evt)} className="text-[10px] text-brand-blue hover:underline">
                        Editează
                      </button>
                      <button onClick={() => { onDeleteEvent(evt.id); toast.success("Eveniment șters!"); }} className="text-[10px] text-red-500 hover:text-red-700">
                        Șterge
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button size="sm" variant="outline" className="mt-4" onClick={() => { setEditingId(null); setForm({ ...emptyForm, color: randomColor() }); setShowForm(true); }}>
              + Eveniment Nou
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
