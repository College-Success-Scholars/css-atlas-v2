/**
 * @file format.ts
 * @module frontend/components/schedule
 *
 * Display helpers for scholar schedules: "Mon 3:00-4:00 PM", "Weeks 5-6".
 * Clock times are "HH:MM"; dates are "YYYY-MM-DD" with no time zone.
 */
import { compareSlots, type ShiftKind, type Slot } from "@css-atlas/shared/schedule"

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

export const KIND_LABEL: Record<ShiftKind, string> = { front_desk: "Front desk", study_session: "Study session" }
export const KIND_SHORT: Record<ShiftKind, string> = { front_desk: "FD", study_session: "SS" }

function parts(time: string): { hour12: number; minute: string; meridiem: "AM" | "PM" } {
  const [hours, minutes] = time.split(":").map(Number)
  return { hour12: ((hours! + 11) % 12) + 1, minute: String(minutes).padStart(2, "0"), meridiem: hours! < 12 ? "AM" : "PM" }
}

/** "15:00" → "3:00 PM" */
export function formatClock(time: string): string {
  const { hour12, minute, meridiem } = parts(time)
  return `${hour12}:${minute} ${meridiem}`
}

/** "15:00","16:00" → "3:00-4:00 PM"; the AM/PM shows once when both ends share it. */
export function formatTimeRange(start: string, end: string): string {
  const a = parts(start)
  const b = parts(end)
  const left = a.meridiem === b.meridiem ? `${a.hour12}:${a.minute}` : formatClock(start)
  return `${left}-${formatClock(end)}`
}

/** "Mon 3:00-4:00 PM" */
export function formatSlot(slot: Pick<Slot, "day_of_week" | "start_time" | "end_time">): string {
  return `${DAY_NAMES[slot.day_of_week]} ${formatTimeRange(slot.start_time, slot.end_time)}`
}

/** Slots grouped by day, Monday through Sunday. */
export function groupByDay(slots: ReadonlyArray<Slot>): Array<{ day: number; slots: Slot[] }> {
  const order = (day: number) => (day + 6) % 7
  const days = [...new Set(slots.map((slot) => slot.day_of_week))].sort((a, b) => order(a) - order(b))
  return days.map((day) => ({ day, slots: slots.filter((slot) => slot.day_of_week === day).sort(compareSlots) }))
}

/** "Week 5", "Weeks 5-6", or "Week 5 onward" when it runs to the last week of the semester. */
export function formatWeekSpan(from: number, to: number | null, lastWeek: number): string {
  if (to === null || to >= lastWeek) return from >= lastWeek ? `Week ${from}` : `Week ${from} onward`
  return from === to ? `Week ${from}` : `Weeks ${from}-${to}`
}

const SHORT_DATE_UTC = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const SHORT_DATE_EASTERN = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" })

/** "2026-12-03" → "Dec 3" */
export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return SHORT_DATE_UTC.format(new Date(Date.UTC(year, month - 1, day)))
}

/** "2026-12-03T14:00:00.000Z" → "Dec 3" in Eastern time. */
export function formatInstantDate(instant: string): string {
  return SHORT_DATE_EASTERN.format(new Date(instant))
}
