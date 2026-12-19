/**
 * @file load-coming-up.ts
 * @module frontend/components/events
 *
 * Server-side loader for the "Coming up" list. A failure in either source
 * leaves that source out instead of breaking the page.
 */
import { cache } from "react"
import { listAssignments, type Assignment } from "@css-atlas/shared/contracts/assignments"
import { MAX_PAGE_SIZE } from "@css-atlas/shared/api/list"
import { callApi, callEndpoint } from "@/lib/server/api-client"
import { buildComingUp, type ComingUpItem } from "./coming-up"

/**
 * Calendar events from now through the API's default window
 * (DEFAULT_EVENT_WINDOW_DAYS), or null if they can't be read. Cached per
 * request, so a page can start it before its auth check and loadComingUp
 * picks up the same request instead of waiting behind it.
 */
export const loadUpcomingCalendar = cache(() =>
  callApi((api) => api.events.list({ query: { pageSize: MAX_PAGE_SIZE } }))
    .then(({ items }) => items)
    .catch(() => null)
)

export async function loadComingUp(options: {
  /** Team leaders also see their open assignments. */
  includeAssignments: boolean
}): Promise<{ items: ComingUpItem[]; assignments: readonly Assignment[] }> {
  const [events, assignments] = await Promise.all([
    loadUpcomingCalendar(),
    options.includeAssignments
      ? callEndpoint(listAssignments)
          .then((list) => list.assignments)
          .catch(() => [])
      : Promise.resolve([]),
  ])
  return { items: buildComingUp(events ?? [], assignments), assignments }
}
