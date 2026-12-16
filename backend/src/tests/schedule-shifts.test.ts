import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  changes: [] as unknown[],
  semester: null as unknown,
  breaks: [] as unknown[],
  shifts: [] as unknown[],
}));

/** A query that resolves to `data` whatever filters are chained on it. */
const query = (data: () => unknown) => {
  const q: Record<string, unknown> = {};
  for (const method of ["select", "eq", "in", "lte", "gte", "order", "limit", "not"]) q[method] = () => q;
  q.then = (resolve: (value: unknown) => void) => resolve({ data: data(), error: null });
  return q;
};

vi.mock("../supabase/client.js", () => ({
  getSupabaseClient: () => ({ from: () => query(() => mocks.changes) }),
  getTypedServiceRoleClient: () => ({ from: () => query(() => mocks.changes) }),
  getSupabaseServiceRoleClient: () => ({
    from: (table: string) => query(() => (table === "semesters" ? mocks.semester : mocks.breaks)),
  }),
}));

import { fetchAssignmentsForDate } from "../domains/notifications/detectors/detector-data.js";
import { getScheduleBoard } from "../services/schedule-board.service.js";
import { fetchScheduledShifts } from "../services/schedule.service.js";
import type { ScholarShiftAssignment } from "../models/session-log.model.js";

vi.mock("../services/semester.service.js", () => ({
  getActiveSemesterRow: async () => ({ id: 1, iso_week_offset: 1, start_date: "2026-08-31", end_date: "2026-12-11" }),
}));
vi.mock("../services/user.service.js", () => ({
  fetchAllUsersForMemo: async () => [{ uid: "S1", first_name: "Ann", last_name: "A", cohort: 2029, fd_required: 60, ss_required: 60 }],
  isEligibleScholar: () => true,
}));

const dbRow = (id: string, over: Record<string, unknown>) => ({
  id,
  scholar_id: "S1",
  semester_id: 1,
  start_week: 1,
  end_week: null,
  start_date: "2026-08-31",
  end_date: null,
  kinds: ["front_desk", "study_session"],
  reason: "r",
  status: "approved",
  direct: true,
  base_version: null,
  requested_by: null,
  requested_at: "2026-08-20T10:00:00+00:00",
  decided_by: null,
  decided_at: "2026-08-20T10:00:00+00:00",
  decision_note: null,
  semesters: { start_date: "2026-08-31", end_date: "2026-12-11" },
  schedule_change_slots: [],
  ...over,
});

const slot = (session_kind: string, day_of_week: number, start_time: string, end_time: string) => ({
  session_kind,
  day_of_week,
  start_time,
  end_time,
});

const client = { from: () => query(() => mocks.changes) } as never;

describe("fetchScheduledShifts", () => {
  beforeEach(() => {
    mocks.changes = [];
  });

  it("returns one row per slot per run of dates, so a temporary change leaves the original on both sides", async () => {
    mocks.changes = [
      dbRow("import", { schedule_change_slots: [slot("front_desk", 1, "15:00:00", "16:00:00")] }),
      dbRow("temp", {
        kinds: ["front_desk"],
        start_week: 3,
        end_week: 4,
        start_date: "2026-09-14",
        end_date: "2026-09-27",
        decided_at: "2026-09-01T10:00:00+00:00",
        schedule_change_slots: [slot("front_desk", 2, "10:00:00", "11:00:00")],
      }),
    ];
    const rows = await fetchScheduledShifts(client);
    expect(rows.map((r) => [r.day_of_week, r.start_time, r.effective_from, r.effective_to])).toEqual([
      [1, "15:00", "2026-08-31", "2026-09-13"],
      [2, "10:00", "2026-09-14", "2026-09-27"],
      [1, "15:00", "2026-09-28", "2026-12-11"],
    ]);
  });

  it("keeps an open-ended change inside its semester", async () => {
    mocks.changes = [dbRow("import", { schedule_change_slots: [slot("study_session", 3, "10:00:00", "12:00:00")] })];
    const [row] = await fetchScheduledShifts(client);
    expect(row).toMatchObject({ scholar_id: "S1", semester_id: 1, session_kind: "study_session", effective_to: "2026-12-11" });
  });

  it("returns nothing for an empty scholar list without querying", async () => {
    mocks.changes = [dbRow("import", { schedule_change_slots: [slot("front_desk", 1, "15:00:00", "16:00:00")] })];
    expect(await fetchScheduledShifts(client, { scholarIds: [] })).toEqual([]);
  });
});

describe("fetchAssignmentsForDate (sign-in detectors)", () => {
  beforeEach(() => {
    mocks.semester = [{ id: 1, start_date: "2026-08-31", end_date: "2026-12-11" }];
    mocks.breaks = [];
    mocks.changes = [
      dbRow("import", { schedule_change_slots: [slot("front_desk", 1, "15:00:00", "16:00:00")] }),
      dbRow("temp", {
        kinds: ["front_desk"],
        start_week: 3,
        end_week: 4,
        start_date: "2026-09-14",
        end_date: "2026-09-27",
        decided_at: "2026-09-01T10:00:00+00:00",
        schedule_change_slots: [slot("front_desk", 1, "17:00:00", "18:00:00")],
      }),
    ];
  });

  it("returns the shift in effect on that date, not the one replaced for those weeks", async () => {
    const during = await fetchAssignmentsForDate(new Date("2026-09-14T16:00:00Z"));
    expect(during.map((r) => r.start_time)).toEqual(["17:00"]);
    const after = await fetchAssignmentsForDate(new Date("2026-09-28T16:00:00Z"));
    expect(after.map((r) => r.start_time)).toEqual(["15:00"]);
  });

  it("returns nothing for a shift whose weekday does not match the date", async () => {
    expect(await fetchAssignmentsForDate(new Date("2026-09-15T16:00:00Z"))).toEqual([]);
  });
});

describe("getScheduleBoard", () => {
  beforeEach(() => {
    mocks.changes = [
      dbRow("import", { schedule_change_slots: [slot("front_desk", 1, "15:00:00", "16:00:00")] }),
      dbRow("later", {
        kinds: ["front_desk"],
        start_week: 3,
        start_date: "2026-09-14",
        decided_at: "2026-09-01T10:00:00+00:00",
        schedule_change_slots: [slot("front_desk", 1, "16:00:00", "17:00:00")],
      }),
    ];
  });

  it("shows the schedule in effect this week", async () => {
    const early = await getScheduleBoard(new Date("2026-09-08T16:00:00Z"));
    expect(early.scholars[0]!.shifts.map((s) => s.startTime)).toEqual(["15:00"]);
    const later = await getScheduleBoard(new Date("2026-10-06T16:00:00Z"));
    expect(later.scholars[0]!.shifts.map((s) => s.startTime)).toEqual(["16:00"]);
  });

  it("keeps the last schedule during a break instead of going blank", async () => {
    const winter = await getScheduleBoard(new Date("2026-12-16T16:00:00Z"));
    expect(winter.scholars[0]!.shifts.map((s) => s.startTime)).toEqual(["16:00"]);
  });
});
