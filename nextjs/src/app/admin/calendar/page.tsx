"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import type { CalendarEventRecord } from "@/types";
import { CalendarView } from "@/components/admin/CalendarView";
import toast from "react-hot-toast";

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
		data: Omit<CalendarEventRecord, "id" | "created" | "updated">,
	) => {
		try {
			await pb.collection("calendar_events").create(data);
			load();
			toast.success("Eveniment adăugat!");
		} catch (error) {
			toast.error("Eroare adăugare aveniment!" + "\n" + JSON.stringify(error));
		}
	};

	const handleDeleteEvent = async (id: string) => {
		if (confirm("Sigur ștergi acest eveniment?")) {
			try {
				await pb.collection("calendar_events").delete(id);
				load();

				toast.success("Eveniment șters!");
			} catch (error) {
				toast.error(
					"Eroare ștergere aveniment!" + "\n" + JSON.stringify(error),
				);
			}
		}
	};

	const handleUpdateEvent = async (
		id: string,
		data: Partial<CalendarEventRecord>,
	) => {
		try {
			await pb.collection("calendar_events").update(id, data);
			load();

			toast.success("Eveniment actualizat!");
		} catch (error) {
			toast.error(
				"Eroare actualizare aveniment!" + "\n" + JSON.stringify(error),
			);
		}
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
