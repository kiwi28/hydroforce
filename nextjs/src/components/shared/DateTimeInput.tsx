"use client";

interface DateTimeInputProps {
  value: string; // ISO-like: "YYYY-MM-DDTHH:MM"
  onChange: (value: string) => void;
  label: string;
  className?: string;
  required?: boolean;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

export function DateTimeInput({ value, onChange, label, className, required }: DateTimeInputProps) {
  const datePart = value ? value.slice(0, 10) : "";
  const hourPart = value ? value.slice(11, 13) : "09";
  const minutePart = value ? value.slice(14, 16) : "00";

  const setDate = (d: string) => onChange(`${d}T${hourPart}:${minutePart}:00.000Z`);
  const setHour = (h: string) => onChange(`${datePart}T${h}:${minutePart}:00.000Z`);
  const setMinute = (m: string) => onChange(`${datePart}T${hourPart}:${m}:00.000Z`);

  return (
    <div className={className}>
      <label className="text-sm font-semibold text-text-secondary">{label}</label>
      <div className="mt-1 flex gap-2">
        <input
          type="date"
          value={datePart}
          onChange={(e) => setDate(e.target.value)}
          required={required}
          className="flex-1 h-10 rounded-lg border border-input bg-transparent px-3.5 py-2 text-sm cursor-pointer"
        />
        <select
          value={hourPart}
          onChange={(e) => setHour(e.target.value)}
          className="w-16 h-10 rounded-lg border border-input bg-transparent px-2 text-sm text-center cursor-pointer appearance-none"
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <span className="text-text-muted self-center">:</span>
        <select
          value={minutePart}
          onChange={(e) => setMinute(e.target.value)}
          className="w-16 h-10 rounded-lg border border-input bg-transparent px-2 text-sm text-center cursor-pointer appearance-none"
        >
          {MINUTES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
