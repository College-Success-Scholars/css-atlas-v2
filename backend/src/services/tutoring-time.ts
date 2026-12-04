/**
 * @file tutoring-time.ts
 * @module backend/services
 *
 * Pure date and clock helpers for tutoring. Dates are "YYYY-MM-DD" strings
 * (program-local calendar days) and times are "HH:MM"; nothing here reads the
 * clock or depends on the server's time zone.
 */

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const utcMs = (date: string): number => {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1);
};

const isoFromMs = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

const DAY_MS = 24 * 60 * 60 * 1000;

/** ISO weekday of a calendar date, Monday = 1 .. Sunday = 7. */
export function isoWeekday(date: string): number {
  const day = new Date(utcMs(date)).getUTCDay();
  return day === 0 ? 7 : day;
}

export function addDays(date: string, days: number): string {
  return isoFromMs(utcMs(date) + days * DAY_MS);
}

/** Every date from `from` to `to`, inclusive. Empty when `to` is before `from`. */
export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let ms = utcMs(from); ms <= utcMs(to); ms += DAY_MS) dates.push(isoFromMs(ms));
  return dates;
}

/** True for a real calendar date ("2026-02-30" is not). */
export function isRealDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && isoFromMs(utcMs(date)) === date;
}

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

/** "Fri Dec 5". */
export function formatDay(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${weekdayName(isoWeekday(date))} ${MONTH_NAMES[(month ?? 1) - 1]} ${day}`;
}
