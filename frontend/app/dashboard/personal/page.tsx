import { redirect } from "next/navigation";
import { PersonalClient } from "@/components/personal/personal-client";
import { canAccessWeeklyMemo } from "@/lib/auth";
import { getCurrentProfile, getMyMentees } from "@/lib/server/queries";
import { callEndpoint } from "@/lib/server/api-client";
import * as formLogs from "@css-atlas/shared/contracts/form-logs";
import { listAssignments } from "@css-atlas/shared/contracts/assignments";
import { AssignmentsSection } from "@/components/assignments/assignments-section";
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

  const [wahf, mcf, wpl, mentees, assignments] = await Promise.all([
    uids.length ? callEndpoint(formLogs.getWahfByUids, { body: { uids } }) : Promise.resolve([]),
    uids.length ? callEndpoint(formLogs.getMcfByUids, { body: { uids, field: "mentor_uid" } }) : Promise.resolve([]),
    uids.length ? callEndpoint(formLogs.getWplByUids, { body: { uids } }) : Promise.resolve([]),
    getMyMentees(),
    // Assignments must not take the rest of the page down with them.
    callEndpoint(listAssignments).catch(() => null),
  ]);

  // The Program Coordinator (and other managers who never submit WAHF/MCF/WPL)
  // see only Assignments; a manager who is also a team leader keeps everything.
  const showFormTracking = !assignments?.can_manage || wahf.length + mcf.length + wpl.length > 0;

  const currentCampusWeek = dateToCampusWeek(new Date());

  return (
    <div className="space-y-6">
      <PersonalClient
        profile={profile as ProfileRow}
        wahf={wahf}
        mcf={mcf}
        wpl={wpl}
        mentees={mentees}
        currentCampusWeek={currentCampusWeek}
        assignments={assignments ? <AssignmentsSection list={assignments} /> : null}
        showFormTracking={showFormTracking}
      />
    </div>
  );
}
