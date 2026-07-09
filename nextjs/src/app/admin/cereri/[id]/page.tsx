"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/pocketbase";
import type {
	InquiryRecord,
	InquiryStatus,
	CalendarEventStatus,
} from "@/types";
import { INQUIRY_STATUS_LABELS, CALENDAR_EVENT_STATUS_COLORS } from "@/types";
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
import { ImageLightbox } from "@/components/shared/ImageLightbox";
import { DayTimeline } from "@/components/admin/DayTimeline";
import { DateTimeInput } from "@/components/shared/DateTimeInput";
import toast from "react-hot-toast";

const EVENT_COLORS = [
  "#0584EB", "#3B82F6", "#6366F1", "#8B5CF6",
  "#10B981", "#F59E0B", "#EF4444", "#EC4899",
  "#14B8A6", "#F97316", "#84CC16", "#06B6D4",
];
import type { CalendarEventRecord } from "@/types";

export default function InquiryDetailPage() {
	const params = useParams<{ id: string }>();
	const id = params?.id;
	const router = useRouter();
	const [inquiry, setInquiry] = useState<InquiryRecord | null>(null);
	const [scheduleMode, setScheduleMode] = useState(false);
	const [eventStart, setEventStart] = useState("");
	const [eventEnd, setEventEnd] = useState("");
	const [eventNotes, setEventNotes] = useState("");
	const [eventColor, setEventColor] = useState(EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)]!);
	const [dayEvents, setDayEvents] = useState<CalendarEventRecord[]>([]);
	const pb = createBrowserClient();

	const selectedDate = eventStart ? eventStart.slice(0, 10) : "";

	const loadDayEvents = async (date: string) => {
		if (!date) return;
		const records = await pb.collection("calendar_events").getFullList({
			filter: `start>="${date} 00:00:00" && start<="${date} 23:59:59"`,
			sort: "start",
		});
		setDayEvents(records as unknown as CalendarEventRecord[]);
	};

	const handleStartChange = (value: string) => {
		setEventStart(value);
		if (value) {
			const date = value.slice(0, 10);
			loadDayEvents(date);
			if (!eventEnd || eventEnd < value) {
				// DateTimeInput produces "YYYY-MM-DDTHH:mm:ss.000Z"
				// Add 2 hours by manipulating the string directly (avoids timezone issues)
				const hour = parseInt(value.slice(11, 13), 10);
				const endHour = String((hour + 2) % 24).padStart(2, "0");
				setEventEnd(value.slice(0, 11) + endHour + value.slice(13));
			}
		}
	};

	useEffect(() => {
		if (!id) return;
		pb.collection("inquiries")
			.getOne(id)
			.then(async (r) => {
				const record = r as unknown as InquiryRecord;
				setInquiry(record);
				if (record.status === "nou") {
					await pb.collection("inquiries").update(id, { status: "vizualizat" });
					setInquiry({ ...record, status: "vizualizat" });
				}
			})
			.catch(() => router.push("/admin/cereri"));
	}, [id, pb, router]);

	const updateStatus = async (status: InquiryStatus) => {
		if (!id) return;
		await pb.collection("inquiries").update(id, { status });
		setInquiry((prev) => (prev ? { ...prev, status } : null));
	};

	const handleSchedule = async () => {
		if (!inquiry || !eventStart || !eventEnd || !id) return;
		try {
			await pb.collection("calendar_events").create({
				title: `${inquiry.name} — ${inquiry.message.slice(0, 50)}`,
				start: eventStart,
				end: eventEnd,
				status: "programat" as CalendarEventStatus,
				color: eventColor,
				inquiry_id: id,
				notes: eventNotes,
				client_name: inquiry.name,
				client_phone: inquiry.phone,
			});
			await pb.collection("inquiries").update(id, {
				status: "programat" as InquiryStatus,
			});
			toast.success("Cererea a fost programată cu succes!");
			setTimeout(() => router.push("/admin/calendar"), 800);
		} catch {
			toast.error("A apărut o eroare la programare.");
		}
	};

	if (!inquiry) {
		return <p className="p-8 text-text-muted">Se încarcă...</p>;
	}

	return (
		<div>
			<Link
				href="/admin/cereri"
				className="text-brand-blue text-sm hover:underline"
			>
				← Înapoi la Cereri
			</Link>

			<div className="mt-4 grid gap-0 lg:grid-cols-5 lg:gap-6">
				{/* Left column: details + scheduling */}
				<div className="lg:col-span-2 space-y-6">
					<div className="bg-white rounded-2xl border border-border-light p-6">
						<div className="flex items-center gap-3 mb-4">
							<h1 className="text-2xl font-bold text-navy-900">
								{inquiry.name}
							</h1>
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
											<ImageLightbox
												key={i}
												initialIndex={i}
												images={inquiry.images.map((f) => ({
													src: `${POCKETBASE_URL}/api/files/inquiries/${inquiry.id}/${f}`,
													alt: f,
												}))}
												trigger={
													<img
														src={`${POCKETBASE_URL}/api/files/inquiries/${inquiry.id}/${img}`}
														alt={`Poza ${i + 1}`}
														className="h-32 w-32 object-cover rounded-lg hover:ring-2 hover:ring-brand-blue transition-all"
													/>
												}
											/>
										))}
									</div>
								</div>
							)}
						</div>

						<div className="mt-6 flex gap-2 flex-wrap">
							{inquiry.status !== "programat" &&
								inquiry.status !== "finalizat" && (
									<Button
										onClick={() => {
											if (!scheduleMode) {
												const now = new Date();
												now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0);
												const startStr = now.toISOString().slice(0, 16);
												now.setHours(now.getHours() + 2);
												const endStr = now.toISOString().slice(0, 16);
												setEventStart(startStr);
												setEventEnd(endStr);
												loadDayEvents(startStr.slice(0, 10));
											}
											setScheduleMode(!scheduleMode);
										}}
										className="bg-brand-blue text-white"
									>
										{scheduleMode ? "Anulează" : "Programează"}
									</Button>
								)}
						</div>
					</div>

					{scheduleMode && (
						<div className="bg-white rounded-2xl border border-border-light p-6">
							<h3 className="font-bold text-navy-900 mb-4">Programare Nouă</h3>
							<div className="space-y-4">
								<DateTimeInput
									label="Data și ora început"
									value={eventStart}
									onChange={handleStartChange}
								/>
								<DateTimeInput
									label="Data și ora sfârșit"
									value={eventEnd}
									onChange={setEventEnd}
								/>
								<div>
									<Label>Note</Label>
									<Textarea
										value={eventNotes}
										onChange={(e) => setEventNotes(e.target.value)}
										rows={2}
										className="mt-1"
									/>
								</div>
								<div>
									<Label>Culoare</Label>
									<div className="flex gap-1.5 mt-1 flex-wrap">
										{EVENT_COLORS.map((c) => (
											<button
												key={c}
												type="button"
												onClick={() => setEventColor(c)}
												className={`h-6 w-6 rounded-full border-2 transition-all ${eventColor === c ? "border-navy-900 scale-125" : "border-transparent hover:scale-110"}`}
												style={{ backgroundColor: c }}
											/>
										))}
									</div>
								</div>
								<Button
									onClick={handleSchedule}
									className="bg-brand-blue text-white"
								>
									Confirmă Programarea
								</Button>
							</div>
						</div>
					)}
				</div>

				{/* Right column: day timeline — full height */}
				<div className="hidden lg:block lg:col-span-3">
					<div className="sticky top-0">
						{scheduleMode && selectedDate ? (
							<DayTimeline
								date={selectedDate}
								events={dayEvents}
								pendingStart={eventStart}
								pendingEnd={eventEnd}
							/>
						) : scheduleMode ? (
							<div
								className="rounded-xl border border-border-light bg-surface-light flex items-center justify-center text-sm text-text-muted"
								style={{ height: "calc(100vh - 100px)" }}
							>
								Alege o dată pentru a vedea programul zilei
							</div>
						) : (
							<div
								className="rounded-xl border border-border-light bg-surface-light flex items-center justify-center text-sm text-text-muted"
								style={{ height: "calc(100vh - 100px)" }}
							>
								Apasă &ldquo;Programează&rdquo; pentru a planifica această
								cerere
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
