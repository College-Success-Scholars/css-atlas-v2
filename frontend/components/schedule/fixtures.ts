import type { PendingScheduleRequest, ScheduleChange, ScheduleRequest, ScholarSchedule } from "@css-atlas/shared/contracts/schedules"
import { semesterWeeks, type Slot } from "@css-atlas/shared/schedule"

/** Sample data for the schedule components: tests and the browser check share it. */
const semester = { id: 7, name: "Fall 2026", start_date: "2026-08-31", end_date: "2026-12-11" }

export const slot = (kind: Slot["kind"], day_of_week: number, start_time: string, end_time: string): Slot => ({ kind, day_of_week, start_time, end_time })

export const FD_MON = slot("front_desk", 1, "15:00", "16:00")
export const FD_WED = slot("front_desk", 3, "10:00", "11:30")
export const SS_TUE = slot("study_session", 2, "18:00", "19:00")
export const SS_THU = slot("study_session", 4, "18:00", "19:00")
export const BASE_SLOTS: Slot[] = [FD_MON, FD_WED, SS_TUE, SS_THU]

const imported: ScheduleChange = {
  id: "c-import",
  status: "approved",
  direct: true,
  imported: true,
  kinds: ["front_desk", "study_session"],
  start_week: 1,
  end_week: null,
  reason: "Imported from the sign-up sheet",
  decision_note: null,
  requested_by_name: null,
  decided_by_name: null,
  requested_at: "2026-08-20T14:00:00.000Z",
  decided_at: "2026-08-20T14:00:00.000Z",
  removed: [],
  added: BASE_SLOTS,
}

export function scheduleFixture(overrides: Partial<ScholarSchedule> = {}): ScholarSchedule {
  return {
    scholar_id: "s1",
    scholar_name: "Maya Chen",
    required: { front_desk: 150, study_session: 120 },
    semester,
    weeks: semesterWeeks(semester),
    today: "2026-10-14",
    current_week: 7,
    applied: [
      {
        id: imported.id,
        kinds: imported.kinds,
        start_date: "2026-08-31",
        end_date: null,
        decided_at: imported.decided_at ?? "",
        slots: BASE_SLOTS,
      },
    ],
    history: [imported],
    pending: null,
    base_version: imported.decided_at,
    can_approve: false,
    ...overrides,
  }
}

export const pendingFixture = (overrides: Partial<PendingScheduleRequest> = {}): PendingScheduleRequest => ({
  ...imported,
  id: "p-1",
  status: "pending",
  direct: false,
  imported: false,
  kinds: ["front_desk"],
  start_week: 8,
  end_week: null,
  reason: "Class moved to Monday afternoon",
  requested_by_name: "Jordan Lee",
  requested_at: "2026-10-13T15:00:00.000Z",
  decided_at: null,
  removed: [FD_MON],
  added: [slot("front_desk", 1, "16:00", "17:00")],
  out_of_date: false,
  is_mine: false,
  ...overrides,
})

export const requestFixture = (overrides: Partial<ScheduleRequest> = {}): ScheduleRequest => ({
  id: "p-1",
  scholar_id: "s1",
  scholar_name: "Maya Chen",
  requested_by_name: "Jordan Lee",
  requested_at: "2026-10-13T15:00:00.000Z",
  kinds: ["front_desk"],
  start_week: 8,
  end_week: null,
  reason: "Class moved to Monday afternoon",
  out_of_date: false,
  required: { front_desk: 150, study_session: 120 },
  before: BASE_SLOTS,
  after: [slot("front_desk", 1, "16:00", "17:00"), FD_WED, SS_TUE, SS_THU],
  ...overrides,
})
