/**
 * @file load-coming-up.ts
 * @module frontend/components/events
 *
 * Server-side loader for the "Coming up" list. A failure in either source
 * leaves that source out instead of breaking the page.
 */
import { listAssignments, type Assignment } from "@css-atlas/shared/contracts/assignments"
import { listUpcomingEvents } from "@css-atlas/shared/contracts/events"
import { callEndpoint } from "@/lib/server/api-client"
import { buildComingUp, type ComingUpItem } from "./coming-up"

export async function loadComingUp(options: {
  /** Calendar events starting within this many days. */
  days: number
  /** Team leaders also see their open assignments. */
  includeAssignments: boolean
}): Promise<{ items: ComingUpItem[]; assignments: readonly Assignment[] }> {
  const [events, assignments] = await Promise.all([
    callEndpoint(listUpcomingEvents, { query: { days: options.days } })
      .then((list) => list.events)
      .catch(() => []),
    options.includeAssignments
      ? callEndpoint(listAssignments)
          .then((list) => list.assignments)
          .catch(() => [])
      : Promise.resolve([]),
  ])
  return { items: buildComingUp(events, assignments), assignments }
}
