"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import type { CalendarEventRecord } from "@/types";
import { CalendarView } from "@/components/admin/CalendarView";

export default function AdminCalendarPage() {
  const [events, setEvents] = useState<CalendarEventRecord[]>([]);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const records = await pb
      .collection("calendar_events")
      .getFullList({ sort: "start" });
    setEvents(records as unknown as CalendarEventRecord[]);
  }, [pb]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddEvent = async (
    data: Omit<CalendarEventRecord, "id" | "created" | "updated">
  ) => {
    await pb.collection("calendar_events").create(data);
    load();
  };

  const handleDeleteEvent = async (id: string) => {
    if (confirm("Sigur ștergi acest eveniment?")) {
      await pb.collection("calendar_events").delete(id);
      load();
    }
  };

  const handleUpdateEvent = async (id: string, data: Partial<CalendarEventRecord>) => {
    await pb.collection("calendar_events").update(id, data);
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900 mb-6">Calendar</h1>
      <CalendarView
        events={events}
        onAddEvent={handleAddEvent}
        onUpdateEvent={handleUpdateEvent}
        onDeleteEvent={handleDeleteEvent}
      />
    </div>
  );
}
