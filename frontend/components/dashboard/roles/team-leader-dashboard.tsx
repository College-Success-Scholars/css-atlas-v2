/**
 * @file team-leader-dashboard.tsx
 * @module frontend/components/dashboard
 *
 * Home page for team leaders and developers. Leads with the two things a team
 * leader opens Atlas for (their own forms and their mentees), then what's
 * coming up. Other pages stay in the sidebar. Rendered by app/dashboard/page.tsx.
 *
 * ## What does NOT belong here
 * - Scholar-only content (that's scholar-dashboard.tsx)
 */
import Link from "next/link"
import { ClipboardCheck, Handshake } from "lucide-react"
import { ComingUpList } from "@/components/events/coming-up-list"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import type { ComingUpItem } from "@/components/events/coming-up"

type TeamLeaderDashboardProps = {
  firstName?: string | null
  /** When false, hide the Mentees button (same gate as sidebar / mentee page). */
  showMentees?: boolean
  /** The caller's assignments that are not checked off yet. */
  openAssignmentCount?: number
  /** First few "Coming up" items. */
  comingUp?: readonly ComingUpItem[]
}

function formsStatus(openAssignmentCount: number): string {
  if (openAssignmentCount === 0) return "WAHF, WPL, MCF and assignments"
  return `${openAssignmentCount} open assignment${openAssignmentCount === 1 ? "" : "s"} · WAHF, WPL, MCF`
}

export function TeamLeaderDashboard({
  firstName,
  showMentees = false,
  openAssignmentCount = 0,
  comingUp = [],
}: TeamLeaderDashboardProps) {
  const actions = [
    { title: "My forms", href: "/dashboard/personal", icon: ClipboardCheck, description: formsStatus(openAssignmentCount) },
    ...(showMentees
      ? [{ title: "My mentees", href: "/dashboard/mentee", icon: Handshake, description: "Hours, WAHF and check-ins" }]
      : []),
  ]
  const trimmedFirstName = firstName?.trim()

  return (
    <PageContainer>
      <PageHeader title={trimmedFirstName ? `Welcome back, ${trimmedFirstName}` : "Home"} />

      <nav aria-label="Quick actions" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <action.icon className="size-6 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <h2 className="font-medium">{action.title}</h2>
              <p className="text-sm text-muted-foreground">{action.description}</p>
            </div>
          </Link>
        ))}
      </nav>

      <ComingUpList items={comingUp} emptyText="Nothing on the calendar in the next three months." showSeeAll />
    </PageContainer>
  )
}
