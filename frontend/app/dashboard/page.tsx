/**
 * @file page.tsx
 * @module frontend/app/dashboard
 *
 * Main dashboard page (/dashboard).
 * Renders the role-appropriate dashboard via resolveUserRole(): scholar,
 * tutor (sent to Tutoring), team-leader/developer, or default. Scholars and
 * team leaders get the first few "Coming up" items (calendar events; team
 * leaders also see assignments).
 *
 * ## What belongs here
 * - Role detection and dashboard variant selection
 * - Top-level data fetching passed to dashboard components
 *
 * ## What does NOT belong here
 * - Dashboard UI components (those are in components/dashboard/)
 */
import { TeamLeaderDashboard } from "@/components/dashboard/roles/team-leader-dashboard";
import { ScholarDashboard } from "@/components/dashboard/roles/scholar-dashboard";
import { DefaultDashboard } from "@/components/dashboard/roles/default-dashboard";
import { redirect } from "next/navigation";
import { loadComingUp, loadUpcomingCalendar } from "@/components/events/load-coming-up";
import { getRecentFormSubmissions } from "@/lib/server/data";
import { getCurrentUser } from "@/lib/server/queries";
import { canAccessMenteeMonitoring, resolveUserRole } from "@/lib/auth";

/** The home page shows the first few items within the next two weeks; "See all" has the rest. */
const HOME_DAYS = 14;
const HOME_ITEMS = 4;

export default async function Page() {
  // Every role but tutors shows the calendar; start it now instead of after the auth check.
  void loadUpcomingCalendar(HOME_DAYS);
  const me = await getCurrentUser();
  const profile = me?.profile as {
    app_role?: string | null;
    program_role?: string | null;
    mentee_count?: number | null;
    mentee_uids?: string[] | null;
    first_name?: string | null;
  } | null;
  const role = resolveUserRole(profile);

  if (role === "tutor") redirect("/dashboard/tutoring");

  if (role === "scholar") {
    const [entries, comingUp] = await Promise.all([
      getRecentFormSubmissions({
        profile: me?.profile as { student_id?: string | null } | null,
      }),
      loadComingUp({ days: HOME_DAYS, includeAssignments: false }),
    ]);
    return <ScholarDashboard me={me} entries={entries} comingUp={comingUp.items.slice(0, HOME_ITEMS)} />;
  }

  if (role === "team-leader" || role === "developer") {
    const { items, assignments } = await loadComingUp({ days: HOME_DAYS, includeAssignments: true });
    return (
      <TeamLeaderDashboard
        firstName={profile?.first_name}
        showMentees={canAccessMenteeMonitoring(profile)}
        openAssignmentCount={assignments.filter((assignment) => assignment.assigned_to_me && !assignment.completed).length}
        comingUp={items.slice(0, HOME_ITEMS)}
      />
    );
  }

  return <DefaultDashboard />;
}
