"use client";

import type { CalendarEventRecord } from "@/types";

interface DayTimelineProps {
	date: string; // YYYY-MM-DD
	events: CalendarEventRecord[];
	pendingStart?: string; // ISO datetime for the new event being scheduled
	pendingEnd?: string;
}

const START_HOUR = 6; // 06:00
const END_HOUR = 22; // 22:00
const HOUR_HEIGHT = 60; // px per hour
const TOP_PADDING = 12; // px padding before first hour
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => i + START_HOUR);

function timeToY(time: string): number {
	const parts = time.split(":").map(Number);
	const h = parts[0] ?? 0;
	const m = parts[1] ?? 0;
	if (isNaN(h) || isNaN(m)) return 0;
	return TOP_PADDING + ((h - START_HOUR) * 60 + m) * (HOUR_HEIGHT / 60);
}

function durationToHeight(start: string, end: string): number {
	return timeToY(end) - timeToY(start);
}

export function DayTimeline({
	date,
	events,
	pendingStart,
	pendingEnd,
}: DayTimelineProps) {
	// Include events that span this day (multi-day support)
	const dayEvents = events.filter((e) => {
		const evtStart = e.start.slice(0, 10);
		const evtEnd = e.end.slice(0, 10);
		return date >= evtStart && date <= evtEnd;
	});

	const isPendingOnThisDay =
		pendingStart && pendingEnd
			? date >= pendingStart.slice(0, 10) && date <= pendingEnd.slice(0, 10)
			: pendingStart?.startsWith(date);

	return (
		<div className="rounded-xl border border-border-light bg-white overflow-hidden flex flex-col h-full" style={{ minHeight: "calc(100vh - 100px)" }}>
			<div className="px-4 py-2 border-b border-border-light bg-surface-light shrink-0">
				<span className="text-sm font-semibold text-navy-900">
					{new Date(date + "T12:00:00").toLocaleDateString("ro-RO", {
						weekday: "long",
						day: "numeric",
						month: "long",
					})}
				</span>
			</div>

			<div className="relative flex-1 overflow-auto">
				<div
					className="relative"
					style={{ height: HOURS.length * HOUR_HEIGHT + TOP_PADDING }}
				>
					{/* Hour grid lines */}
					{HOURS.map((hour) => (
						<div
							key={hour}
							className="absolute left-0 right-0 border-t border-border-light"
							style={{ top: TOP_PADDING + (hour - START_HOUR) * HOUR_HEIGHT }}
						>
							<span className="absolute -top-2.5 left-2 text-[10px] text-text-muted bg-white px-1">
								{String(hour).padStart(2, "0")}:00
							</span>
						</div>
					))}

					{/* Existing events */}
					{dayEvents.map((evt) => {
						const evtStartDate = evt.start.slice(0, 10);
						const evtEndDate = evt.end.slice(0, 10);
						const isFirstDay = date === evtStartDate;
						const isLastDay = date === evtEndDate;
						const isMultiDay = evtStartDate !== evtEndDate;

						const startTime = isFirstDay ? evt.start.slice(11, 16) : "06:00";
						const endTime = isLastDay ? evt.end.slice(11, 16) : "24:00";
						const top = timeToY(startTime);
						const height = Math.max(durationToHeight(startTime, endTime), 20);

						return (
							<div
								key={evt.id}
								className={`absolute left-16 right-2 rounded-md px-2 py-1 text-xs z-10 overflow-hidden ${
									isMultiDay ? "border-2 border-dashed" : "border-l-2"
								}`}
								style={{
									top,
									height,
									backgroundColor: evt.color + "20",
									borderLeftColor: isMultiDay ? evt.color + "80" : evt.color,
									borderColor: isMultiDay ? evt.color + "60" : undefined,
								}}
							>
								<p className="font-semibold truncate" style={{ color: evt.color }}>
									{evt.title}
									{isMultiDay && !isFirstDay && " (continuare)"}
								</p>
								<p className="text-text-muted text-[10px]">
									{startTime} – {endTime}
									{!isFirstDay && !isLastDay && " (toată ziua)"}
								</p>
								{evt.client_name && (
									<p className="text-text-muted text-[10px] truncate">
										{evt.client_name}
									</p>
								)}
							</div>
						);
					})}

					{/* Pending new event */}
					{isPendingOnThisDay && pendingStart && pendingEnd && (() => {
						const pStartDate = pendingStart.slice(0, 10);
						const pEndDate = pendingEnd.slice(0, 10);
						const pFirst = date === pStartDate;
						const pLast = date === pEndDate;
						const pStartTime = pFirst ? pendingStart.slice(11, 16) : "06:00";
						const pEndTime = pLast ? pendingEnd.slice(11, 16) : "24:00";

						return (
							<div
								className="absolute left-16 right-2 rounded-md px-2 py-1 text-xs z-20 border-2 border-dashed border-brand-blue bg-brand-blue/10"
								style={{
									top: timeToY(pStartTime),
									height: Math.max(durationToHeight(pStartTime, pEndTime), 20),
								}}
							>
								<p className="font-semibold text-brand-blue truncate">
									Nou — în așteptare
								</p>
								<p className="text-text-muted text-[10px]">
									{pStartTime} – {pEndTime}
								</p>
							</div>
						);
					})()}
				</div>
			</div>
		</div>
	);
}
