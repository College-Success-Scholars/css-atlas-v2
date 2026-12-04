/**
 * @file tutoring-time.ts
 * @module backend/services
 *
 * Pure clock helpers for tutoring. Times are program-local "HH:MM".
 */

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

/** Postgres `time` comes back as "HH:MM:SS"; the API speaks "HH:MM". */
export function clock(time: string): string {
  return time.slice(0, 5);
}

export function weekdayName(weekday: number): string {
  return WEEKDAY_NAMES[weekday - 1] ?? String(weekday);
}

function twelveHour(minutes: number): { text: string; meridiem: "AM" | "PM" } {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return {
    text: `${hours % 12 === 0 ? 12 : hours % 12}:${String(mins).padStart(2, "0")}`,
    meridiem: hours < 12 ? "AM" : "PM",
  };
}

/** "4:00–5:00 PM", or "11:30 AM–12:30 PM" when the range crosses noon. */
export function formatTimeRange(start: string, end: string): string {
  const from = twelveHour(toMinutes(start));
  const to = twelveHour(toMinutes(end));
  return from.meridiem === to.meridiem
    ? `${from.text}–${to.text} ${to.meridiem}`
    : `${from.text} ${from.meridiem}–${to.text} ${to.meridiem}`;
}
