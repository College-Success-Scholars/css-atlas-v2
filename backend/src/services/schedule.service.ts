/**
 * @file schedule.service.ts
 * @module backend/services
 *
 * The resolved schedule for readers: one ScholarShiftAssignment row per slot
 * per run of dates it is in effect. Compliance, no-show detection, the mentee
 * review, the sign-in detectors and the schedule board all read shifts here
 * instead of querying schedule tables themselves.
 *
 * ## Responsibilities
 * - Combine each scholar's approved changes with shared/schedule.ts
 * - Keep every row inside its semester's dates
 *
 * ## What does NOT belong here
 * - Requests, approvals and who may edit (schedule-change.service.ts)
 */
import { resolveTimeline, type AppliedChange } from "@css-atlas/shared/schedule";
import type { ChangeRecord } from "../models/schedule-change.model.js";
import type { ScholarShiftAssignment } from "../models/session-log.model.js";
import type { AppSupabaseClient } from "../supabase/client.js";
import { getApprovedChangesWithSemesters } from "./schedule-store.js";

/** An approved change as the resolver takes it. Approved changes always have decided_at. */
export function toAppliedChange(change: ChangeRecord): AppliedChange {
  return {
    id: change.id,
    kinds: change.kinds,
    start_date: change.start_date,
    end_date: change.end_date,
    decided_at: change.decided_at ?? change.requested_at,
    slots: change.slots,
  };
}

/**
 * Scheduled shifts from approved changes. Each row carries the dates it is in
 * effect, clamped to its semester, so a reader counts a shift only on dates
 * inside its range.
 */
export async function fetchScheduledShifts(
  client: AppSupabaseClient,
  filter: { scholarIds?: ReadonlyArray<string>; semesterId?: number } = {},
): Promise<ScholarShiftAssignment[]> {
  const rows = await getApprovedChangesWithSemesters(client, filter);

  const groups = new Map<string, { scholar_id: string; semester_id: number; semester: { start_date: string; end_date: string }; changes: AppliedChange[] }>();
  for (const { change, semester } of rows) {
    const key = `${change.scholar_id}|${change.semester_id}`;
    const group = groups.get(key) ?? { scholar_id: change.scholar_id, semester_id: change.semester_id, semester, changes: [] };
    group.changes.push(toAppliedChange(change));
    groups.set(key, group);
  }

  const shifts: ScholarShiftAssignment[] = [];
  for (const { scholar_id, semester_id, semester, changes } of groups.values()) {
    for (const segment of resolveTimeline(changes)) {
      const effective_from = segment.from > semester.start_date ? segment.from : semester.start_date;
      const effective_to = segment.to !== null && segment.to < semester.end_date ? segment.to : semester.end_date;
      if (effective_from > effective_to) continue;
      for (const slot of segment.slots) {
        shifts.push({
          id: `${segment.change_id}:${slot.kind}:${slot.day_of_week}:${slot.start_time}`,
          scholar_id,
          semester_id,
          session_kind: slot.kind,
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          effective_from,
          effective_to,
        });
      }
    }
  }
  return shifts;
}
