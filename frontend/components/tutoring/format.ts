/**
 * @file format.ts
 * @module frontend/components/tutoring
 *
 * Display helpers for tutoring times and dates. Times are "HH:MM" and dates
 * are "YYYY-MM-DD", both program-local, so nothing here uses a time zone.
 */

export const WEEKDAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 7, label: "Sunday" },
] as const

export const weekdayLabel = (weekday: number): string => WEEKDAYS[weekday - 1]?.label ?? String(weekday)

/** Half-hour steps from 06:00 to 23:30, the values the API accepts. */
export const TIME_OPTIONS: readonly string[] = Array.from({ length: 36 }, (_, i) => {
  const minutes = 6 * 60 + i * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${minutes % 60 === 0 ? "00" : "30"}`
})

/** "16:00" becomes "4:00 PM". */
export function formatClock(time: string): string {
  const [hours = 0, minutes = 0] = time.split(":").map(Number)
  return `${hours % 12 === 0 ? 12 : hours % 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`
}

/** "4:00–5:00 PM", or "11:30 AM–12:30 PM" across noon; matches the announcement. */
export function formatRange(start: string, end: string): string {
  const from = formatClock(start)
  const to = formatClock(end)
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)}–${to}` : `${from}–${to}`
}

/** "2026-12-04" becomes "Fri, Dec 4". */
export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}
