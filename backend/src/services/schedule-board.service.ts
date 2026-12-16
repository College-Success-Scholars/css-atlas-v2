/**
 * @file schedule-board.service.ts
 * @module backend/services
 *
 * Read-only schedule board for /dev/schedule-views: eligible scholars + the
 * standing shifts in effect this week. Changes go through schedule-change.service.ts.
 */
import type { ScheduleBoard, ScheduleBoardScholar, ScheduleBoardShift } from "@css-atlas/shared/contracts/dev";
import { easternIsoDate } from "@css-atlas/shared/eastern-time";
import { scholarYearLabel } from "@css-atlas/shared/time";
import type { ShiftSessionKind, ScholarShiftAssignment } from "../models/session-log.model.js";
import { getSupabaseClient } from "../supabase/client.js";
import { fetchScheduledShifts } from "./schedule.service.js";
import { getActiveSemesterRow } from "./semester.service.js";
import { isEffectiveOn } from "./shift-occurrence.service.js";
import { fetchAllUsersForMemo, isEligibleScholar } from "./user.service.js";

function shortTime(value: string): string {
  return value.trim().slice(0, 5);
}

function toShiftDto(row: ScholarShiftAssignment): ScheduleBoardShift | null {
  if (row.session_kind !== "front_desk" && row.session_kind !== "study_session") {
    return null;
  }
  const id =
    row.id != null
      ? String(row.id)
      : `${row.scholar_id}:${row.session_kind}:${row.day_of_week}:${row.start_time}`;
  return {
    id,
    kind: row.session_kind,
    dayOfWeek: Number(row.day_of_week),
    startTime: shortTime(String(row.start_time ?? "")),
    endTime: shortTime(String(row.end_time ?? "")),
  };
}

/**
 * Hour-eligible scholars with the FD/SS shifts in effect this week. Outside
 * the semester (a break) it shows the nearest day inside it, so the board
 * keeps the last schedule instead of going blank.
 */
export async function getScheduleBoard(asOf: Date): Promise<ScheduleBoard> {
  const users = await fetchAllUsersForMemo();
  const eligible = users.filter(isEligibleScholar);
  const uids = eligible.map((u) => u.uid);
  const semester = await getActiveSemesterRow();
  const today = easternIsoDate(asOf);
  const date = semester ? (today < semester.start_date ? semester.start_date : today > semester.end_date ? semester.end_date : today) : today;
  const assignments = semester ? await fetchScheduledShifts(getSupabaseClient(), { scholarIds: uids, semesterId: semester.id }) : [];

  const shiftsByUid = new Map<string, ScheduleBoardShift[]>();
  for (const row of assignments) {
    if (!isEffectiveOn(row, date)) continue;
    const dto = toShiftDto(row);
    if (!dto) continue;
    const list = shiftsByUid.get(row.scholar_id) ?? [];
    list.push(dto);
    shiftsByUid.set(row.scholar_id, list);
  }

  const scholars: ScheduleBoardScholar[] = eligible.map((u) => {
    const name = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
    const shifts = (shiftsByUid.get(u.uid) ?? []).sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
      return a.startTime.localeCompare(b.startTime);
    });
    return {
      uid: u.uid,
      name: name || u.uid,
      cohort: u.cohort,
      classYearLabel: scholarYearLabel(u.cohort),
      fd_required: u.fd_required != null ? Number(u.fd_required) : 0,
      ss_required: u.ss_required != null ? Number(u.ss_required) : 0,
      shifts,
    };
  });

  scholars.sort((a, b) => {
    const cohortA = a.cohort ?? 0;
    const cohortB = b.cohort ?? 0;
    if (cohortA !== cohortB) return cohortB - cohortA; // fresher cohort first
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  return { scholars };
}
