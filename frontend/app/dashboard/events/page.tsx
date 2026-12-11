/**
 * @file page.tsx
 * @module frontend/app/dashboard/events
 *
 * Events page (/dashboard/events): everything coming up in the next few
 * months, from the program's Google Calendar. Team leaders also see their
 * open assignments. The home page's "See all" link lands here.
 */
import { ComingUpList } from "@/components/events/coming-up-list"
import { loadComingUp, loadUpcomingCalendar } from "@/components/events/load-coming-up"
import { canAccessWeeklyMemo } from "@/lib/auth"
import { getCurrentProfile } from "@/lib/server/queries"

const EVENTS_DAYS = 90

export default async function EventsPage() {
  void loadUpcomingCalendar(EVENTS_DAYS)
  const profile = await getCurrentProfile()
  const { items } = await loadComingUp({ days: EVENTS_DAYS, includeAssignments: canAccessWeeklyMemo(profile) })

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Events</h1>
        <p className="text-sm text-muted-foreground">Everything coming up on the CSS calendar.</p>
      </div>
      <ComingUpList items={items} emptyText="Nothing on the calendar in the next three months." />
    </div>
  )
}
