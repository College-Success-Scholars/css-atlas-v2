/**
 * @file coming-up.ts
 * @module frontend/components/events
 *
 * Builds the "Coming up" list: calendar events plus the caller's open
 * assignments, as one list sorted by date. When an assignment's form is the
 * link on a calendar event, the two become one item: the event, with
 * "RSVP by <due date>".
 */
import { EASTERN_TIMEZONE, parseEasternDate } from "@css-atlas/shared/eastern-time"
import type { Assignment } from "@css-atlas/shared/contracts/assignments"
import type { UpcomingEvent } from "@css-atlas/shared/contracts/events"
import { formatDueDate } from "@/components/assignments/format"

export type ComingUpItem = {
  key: string
  /** What. */
  title: string
  /** When, e.g. "Thu, Dec 10 · 6:00 PM – 8:00 PM". Null for an assignment with no event. */
  when: string | null
  /** Where. */
  location: string | null
  /** Where a click goes: the RSVP form, or the event's link. */
  href: string | null
  /** "Thu, Dec 10" when there is an assignment to complete by then. */
  rsvpBy: string | null
  /** ISO instant used for ordering. */
  sortKey: string
}

const sameLink = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "")

const dayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: EASTERN_TIMEZONE,
})
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: EASTERN_TIMEZONE,
})

/** "Thu, Dec 10 · 6:00 PM – 8:00 PM", or "Sat, Dec 12 · All day". Program time zone. */
export function formatEventWhen(event: Pick<UpcomingEvent, "starts_at" | "ends_at" | "all_day">): string {
  const start = new Date(event.starts_at)
  const day = dayFormat.format(start)
  if (event.all_day) return `${day} · All day`
  const startTime = timeFormat.format(start)
  return event.ends_at ? `${day} · ${startTime} – ${timeFormat.format(new Date(event.ends_at))}` : `${day} · ${startTime}`
}

/**
 * Events and open assignments, soonest first. Assignments count only when they
 * are the caller's, not done, not past due, and due before `until` (the end of
 * the events' window, ISO), so both lists cover the same days.
 */
export function buildComingUp(
  events: readonly UpcomingEvent[],
  assignments: readonly Assignment[],
  until: string,
): ComingUpItem[] {
  const open = assignments.filter(
    (assignment): assignment is Assignment & { due_date: string } =>
      assignment.assigned_to_me && !assignment.completed && !assignment.is_past_due && assignment.due_date !== null,
  )
  const matched = new Set<string>()

  const eventItems = events.map((event): ComingUpItem => {
    const link = event.link
    const assignment = link ? open.find((candidate) => sameLink(candidate.form_url, link)) : undefined
    if (assignment) matched.add(assignment.id)
    return {
      key: `event:${event.id}`,
      title: event.title,
      when: formatEventWhen(event),
      location: event.location,
      href: assignment?.form_url ?? event.link,
      rsvpBy: assignment ? formatDueDate(assignment.due_date) : null,
      sortKey: event.starts_at,
    }
  })

  const assignmentItems = open
    .filter((assignment) => !matched.has(assignment.id) && parseEasternDate(assignment.due_date).toISOString() < until)
    .map((assignment): ComingUpItem => ({
      key: `assignment:${assignment.id}`,
      title: assignment.title,
      when: null,
      location: null,
      href: assignment.form_url,
      rsvpBy: formatDueDate(assignment.due_date),
      sortKey: parseEasternDate(assignment.due_date).toISOString(),
    }))

  return [...eventItems, ...assignmentItems].sort((a, b) => a.sortKey.localeCompare(b.sortKey))
}
