/**
 * @file load-coming-up.ts
 * @module frontend/components/events
 *
 * Server-side loader for the "Coming up" list. A failure in either source
 * leaves that source out instead of breaking the page.
 */
import { cache } from "react"
import { listAssignments, type Assignment } from "@css-atlas/shared/contracts/assignments"
import { listUpcomingEvents } from "@css-atlas/shared/contracts/events"
import { callEndpoint } from "@/lib/server/api-client"
import { buildComingUp, type ComingUpItem } from "./coming-up"

/**
 * The calendar feed for the next `days` days, or null if it can't be read.
 * Cached per request, so a page can start it before its auth check and
 * loadComingUp picks up the same request instead of waiting behind it.
 */
export const loadUpcomingCalendar = cache((days: number) =>
  callEndpoint(listUpcomingEvents, { query: { days } }).catch(() => null)
)

export async function loadComingUp(options: {
  /** Calendar events starting within this many days. */
  days: number
  /** Team leaders also see their open assignments. */
  includeAssignments: boolean
}): Promise<{ items: ComingUpItem[]; assignments: readonly Assignment[] }> {
  const [calendar, assignments] = await Promise.all([
    loadUpcomingCalendar(options.days),
    options.includeAssignments
      ? callEndpoint(listAssignments)
          .then((list) => list.assignments)
          .catch(() => [])
      : Promise.resolve([]),
  ])
  // Without the calendar there is no window to cut assignments at, so they are left out too.
  const items = calendar ? buildComingUp(calendar.events, assignments, calendar.until) : []
  return { items, assignments }
}
