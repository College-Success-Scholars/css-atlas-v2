import { redirect } from "next/navigation";
import { PersonalClient } from "@/components/personal/personal-client";
import { canAccessWeeklyMemo } from "@/lib/auth";
import { canApproveScheduleChanges } from "@css-atlas/shared/auth";
import { getCurrentProfile, getMyMentees } from "@/lib/server/queries";
import { callEndpoint } from "@/lib/server/api-client";
import * as formLogs from "@css-atlas/shared/contracts/form-logs";
import { listAssignments } from "@css-atlas/shared/contracts/assignments";
import { listScheduleRequests } from "@css-atlas/shared/contracts/schedules";
import { AssignmentsSection } from "@/components/assignments/assignments-section";
import { ScheduleRequestsSection } from "@/components/schedule/schedule-requests-section";
import { dateToCampusWeek } from "@/lib/format/time";
import { ProfileRow } from "@/lib/types/supabase";

export default async function PersonalPage() {
  const profile = await getCurrentProfile();

  // Personal monitoring is team_leader+ (same effective-role gate as Memo).
  if (!canAccessWeeklyMemo(profile)) {
    redirect("/dashboard");
  }

  const uid = String((profile as Record<string, unknown>).student_id ?? "");
  const uids = uid ? [uid] : [];

  const [wahf, mcf, wpl, mentees, assignments, scheduleRequests] = await Promise.all([
    uids.length ? callEndpoint(formLogs.getWahfByUids, { body: { uids } }) : Promise.resolve([]),
    uids.length ? callEndpoint(formLogs.getMcfByUids, { body: { uids, field: "mentor_uid" } }) : Promise.resolve([]),
    uids.length ? callEndpoint(formLogs.getWplByUids, { body: { uids } }) : Promise.resolve([]),
    getMyMentees(),
    // Assignments must not take the rest of the page down with them.
    callEndpoint(listAssignments).catch(() => null),
    canApproveScheduleChanges(profile) ? callEndpoint(listScheduleRequests).catch(() => null) : null,
  ]);

  // The Program Coordinator (and other managers who never submit WAHF/MCF/WPL)
  // see only Assignments; a manager who is also a team leader keeps everything.
  const showFormTracking = !assignments?.can_manage || wahf.length + mcf.length + wpl.length > 0;

  const currentCampusWeek = dateToCampusWeek(new Date());

  return (
    <PersonalClient
      profile={profile as ProfileRow}
      wahf={wahf}
      mcf={mcf}
      wpl={wpl}
      mentees={mentees}
      currentCampusWeek={currentCampusWeek}
      scheduleRequests={scheduleRequests ? <ScheduleRequestsSection list={scheduleRequests} /> : null}
      assignments={assignments ? <AssignmentsSection list={assignments} /> : null}
      showFormTracking={showFormTracking}
    />
  );
}
