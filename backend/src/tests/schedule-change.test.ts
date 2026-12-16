import { Effect, Exit } from "effect";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrentCaller, type Caller } from "../context/current-caller.js";
import type { ChangeRecord, Decision, NewChange } from "../models/schedule-change.model.js";
import { ConflictError, ForbiddenError, ValidationError } from "../utils/domain-error.js";

/** An in-memory schedule store, so the rules run against real state instead of a mocked call list. */
const db = vi.hoisted(() => ({ changes: [] as ChangeRecord[], nextId: 1 }));

vi.mock("../services/schedule-store.js", () => {
  const semester = { id: 1, name: "Fall 2026", start_date: "2026-08-31", end_date: "2026-12-11" };
  const scholars = new Map([
    ["S1", { uid: "S1", name: "Ann Scholar", fd_required: 60, ss_required: 60 }],
    ["S2", { uid: "S2", name: "Bo Scholar", fd_required: 60, ss_required: 60 }],
  ]);
  const names = new Map([
    ["tl-1", "Tia Leader"],
    ["tl-2", "Tom Leader"],
    ["dev-1", "Dana Developer"],
  ]);
  return {
    getActiveSemester: async () => semester,
    getScholars: async (uids: string[]) => new Map([...scholars].filter(([uid]) => uids.includes(uid))),
    getProfileNames: async () => names,
    getChangesForScholar: async (scholar: string, semesterId: number) =>
      db.changes.filter((c) => c.scholar_id === scholar && c.semester_id === semesterId),
    getApprovedChanges: async (scholarIds: string[], semesterId: number) =>
      db.changes.filter((c) => scholarIds.includes(c.scholar_id) && c.semester_id === semesterId && c.status === "approved"),
    getPendingChanges: async () => db.changes.filter((c) => c.status === "pending"),
    getChange: async (id: string) => db.changes.find((c) => c.id === id) ?? null,
    insertChange: async (change: NewChange) => {
      if (change.status === "pending" && db.changes.some((c) => c.scholar_id === change.scholar_id && c.status === "pending")) {
        return "pending_exists";
      }
      const id = `change-${db.nextId++}`;
      db.changes.push({ ...change, id });
      return { id };
    },
    decideChange: async (id: string, decision: Decision) => {
      const change = db.changes.find((c) => c.id === id && c.status === "pending");
      if (!change) return null;
      Object.assign(change, decision);
      return change;
    },
  };
});

import {
  approveScheduleRequest,
  cancelScheduleRequest,
  getScholarSchedule,
  listScheduleRequests,
  rejectScheduleRequest,
  submitScheduleChange,
} from "../services/schedule-change.service.js";

const MON_3_4 = { kind: "front_desk", day_of_week: 1, start_time: "15:00", end_time: "16:00" } as const;
const MON_4_5 = { kind: "front_desk", day_of_week: 1, start_time: "16:00", end_time: "17:00" } as const;
const WED_10_11 = { kind: "study_session", day_of_week: 3, start_time: "10:00", end_time: "11:00" } as const;

const IMPORTED_AT = "2026-08-20T10:00:00.000Z";

const imported: ChangeRecord = {
  id: "import-S1",
  scholar_id: "S1",
  semester_id: 1,
  start_week: 1,
  end_week: null,
  start_date: "2026-08-31",
  end_date: null,
  kinds: ["front_desk", "study_session"],
  reason: "Imported from the sign-up sheet",
  status: "approved",
  direct: true,
  base_version: null,
  requested_by: null,
  requested_at: IMPORTED_AT,
  decided_by: null,
  decided_at: IMPORTED_AT,
  decision_note: null,
  slots: [MON_3_4, WED_10_11],
};

const caller = (userId: string, appRole: string): Caller => ({
  userId,
  email: null,
  actorId: userId,
  profile: { id: userId, app_role: appRole } as Caller["profile"],
  realProfile: null,
  activeTestProfileId: null,
  isActingAsTestProfile: false,
  asOf: new Date("2026-09-21T14:00:00.000Z"),
});

/** The same person a few minutes later. */
const later = (who: Caller, minutes = 5): Caller => ({ ...who, asOf: new Date(who.asOf.getTime() + minutes * 60_000) });

const tl = caller("tl-1", "team_leader");
const otherTl = caller("tl-2", "team_leader");
const approver = caller("dev-1", "developer");

const run = <A, E>(effect: Effect.Effect<A, E, CurrentCaller>, as: Caller = tl) =>
  Effect.runPromiseExit(Effect.provideService(effect, CurrentCaller, as));

const failure = (exit: Exit.Exit<unknown, unknown>) => (Exit.isFailure(exit) ? exit.cause.reasons.map((r) => (r as { error?: unknown }).error) : []);

/** Move Monday FD from 3-4 PM to 4-5 PM from week 5. */
const move = { start_week: 5, end_week: null, reason: "Class conflict", slots: [MON_4_5, WED_10_11], base_version: IMPORTED_AT };

beforeEach(() => {
  db.changes = [structuredClone(imported)];
  db.nextId = 1;
});

describe("submitScheduleChange", () => {
  it("records a team leader's change as a pending request for the touched kind only", async () => {
    const exit = await run(submitScheduleChange("S1", move));
    expect(exit).toEqual(Exit.succeed({ id: "change-1", status: "pending" }));
    expect(db.changes[1]).toMatchObject({
      status: "pending",
      direct: false,
      kinds: ["front_desk"],
      start_date: "2026-09-28",
      end_date: null,
      requested_by: "tl-1",
      base_version: IMPORTED_AT,
      slots: [MON_4_5],
    });
  });

  it("requires each touched kind to total exactly the scholar's required minutes", async () => {
    for (const slots of [[MON_3_4, { ...MON_4_5, end_time: "16:30" }, WED_10_11], [{ ...MON_4_5, end_time: "16:30" }, WED_10_11]]) {
      const exit = await run(submitScheduleChange("S1", { ...move, slots }));
      expect(failure(exit)[0]).toBeInstanceOf(ValidationError);
    }
    expect(failure(await run(submitScheduleChange("S1", { ...move, slots: [{ ...MON_4_5, end_time: "16:30" }, WED_10_11] })))[0]).toMatchObject({
      field: "slots",
      message: "Front desk must total 60 min/week; this schedule is 30",
    });
    expect(db.changes).toHaveLength(1);
  });

  it("does not check the total of a kind the change leaves alone", async () => {
    const underRequired = { ...WED_10_11, end_time: "10:30" };
    // SS is below the requirement already; only FD changes, so only FD is checked.
    db.changes[0]!.slots = [MON_3_4, underRequired];
    const exit = await run(submitScheduleChange("S1", { ...move, slots: [MON_4_5, underRequired] }));
    expect(exit).toEqual(Exit.succeed({ id: "change-1", status: "pending" }));
  });

  it("allows only one pending request per scholar", async () => {
    await run(submitScheduleChange("S1", move));
    const second = await run(submitScheduleChange("S1", { ...move, start_week: 7, slots: [{ ...MON_4_5, day_of_week: 2 }, WED_10_11] }), otherTl);
    expect(failure(second)[0]).toEqual(new ConflictError({ message: "This scholar already has a pending request" }));
    expect(db.changes.filter((c) => c.status === "pending")).toHaveLength(1);
  });

  it("lets an approver apply a change at once, with no total restriction, and logs them as the decider", async () => {
    const exit = await run(submitScheduleChange("S1", { ...move, slots: [{ ...MON_4_5, end_time: "16:30" }, WED_10_11] }), approver);
    expect(exit).toEqual(Exit.succeed({ id: "change-1", status: "approved" }));
    expect(db.changes[1]).toMatchObject({
      status: "approved",
      direct: true,
      requested_by: "dev-1",
      decided_by: "dev-1",
      decided_at: "2026-09-21T14:00:00.000Z",
    });
  });

  it("lets an approver apply a change while a team leader's request is pending, which makes that request out of date", async () => {
    await run(submitScheduleChange("S1", move));
    const direct = await run(submitScheduleChange("S1", { ...move, start_week: 6, slots: [{ ...MON_4_5, day_of_week: 2 }, WED_10_11] }), later(approver));
    expect(Exit.isSuccess(direct)).toBe(true);
    const schedule = await run(getScholarSchedule("S1"));
    expect(Exit.isSuccess(schedule) && schedule.value.pending).toMatchObject({ out_of_date: true });
  });

  it("refuses a change that matches the schedule already in effect", async () => {
    const exit = await run(submitScheduleChange("S1", { ...move, slots: [MON_3_4, WED_10_11] }));
    expect(failure(exit)[0]).toBeInstanceOf(ValidationError);
  });

  it("refuses when the schedule changed since the form loaded", async () => {
    const exit = await run(submitScheduleChange("S1", { ...move, base_version: "2026-08-01T00:00:00.000Z" }));
    expect(failure(exit)[0]).toEqual(new ConflictError({ message: "The schedule changed; reload" }));
  });

  it("refuses weeks outside the semester and an end week before the start", async () => {
    expect(failure(await run(submitScheduleChange("S1", { ...move, start_week: 40 })))[0]).toMatchObject({ field: "start_week" });
    expect(failure(await run(submitScheduleChange("S1", { ...move, end_week: 3 })))[0]).toMatchObject({ field: "end_week" });
  });

  it("refuses overlapping shifts", async () => {
    const exit = await run(submitScheduleChange("S1", { ...move, slots: [MON_4_5, { ...WED_10_11, day_of_week: 1, start_time: "16:30", end_time: "17:30" }] }), approver);
    expect(failure(exit)[0]).toMatchObject({ field: "slots", message: "Shifts on the same day cannot overlap." });
  });

  it("accepts a change that starts in a week that already started", async () => {
    const exit = await run(submitScheduleChange("S1", { ...move, start_week: 2, end_week: 3 }));
    expect(Exit.isSuccess(exit)).toBe(true);
    expect(db.changes[1]).toMatchObject({ start_date: "2026-09-07", end_date: "2026-09-20" });
  });
});

describe("approve, reject and cancel", () => {
  beforeEach(async () => {
    await run(submitScheduleChange("S1", move));
  });

  it("lets an approver approve a request, which then applies from its start week", async () => {
    const exit = await run(approveScheduleRequest("change-1"), approver);
    expect(exit).toEqual(Exit.succeed({ id: "change-1", status: "approved" }));
    expect(db.changes[1]).toMatchObject({ status: "approved", decided_by: "dev-1" });
    const schedule = await run(getScholarSchedule("S1"));
    expect(Exit.isSuccess(schedule) && schedule.value.applied.map((c) => c.id)).toEqual(["import-S1", "change-1"]);
  });

  it("does not let a team leader approve or reject", async () => {
    expect(failure(await run(approveScheduleRequest("change-1"), otherTl))[0]).toBeInstanceOf(ForbiddenError);
    expect(failure(await run(rejectScheduleRequest("change-1", null), tl))[0]).toBeInstanceOf(ForbiddenError);
    expect(db.changes[1]!.status).toBe("pending");
  });

  it("rejects with a note", async () => {
    await run(rejectScheduleRequest("change-1", "Not this week"), approver);
    expect(db.changes[1]).toMatchObject({ status: "rejected", decision_note: "Not this week", decided_by: "dev-1" });
  });

  it("lets only the requester cancel", async () => {
    expect(failure(await run(cancelScheduleRequest("change-1"), otherTl))[0]).toBeInstanceOf(ForbiddenError);
    expect(failure(await run(cancelScheduleRequest("change-1"), approver))[0]).toBeInstanceOf(ForbiddenError);
    expect(db.changes[1]!.status).toBe("pending");
    expect(await run(cancelScheduleRequest("change-1"), tl)).toEqual(Exit.succeed({ id: "change-1", status: "cancelled" }));
  });

  it("frees the scholar for a new request once one is cancelled", async () => {
    await run(cancelScheduleRequest("change-1"));
    const exit = await run(submitScheduleChange("S1", move));
    expect(Exit.isSuccess(exit)).toBe(true);
  });

  it("refuses to decide a request twice", async () => {
    await run(rejectScheduleRequest("change-1", null), approver);
    expect(failure(await run(approveScheduleRequest("change-1"), approver))[0]).toBeInstanceOf(ConflictError);
    expect(failure(await run(cancelScheduleRequest("change-1")))[0]).toBeInstanceOf(ConflictError);
  });

  it("can only reject a request that is out of date", async () => {
    await run(submitScheduleChange("S1", { ...move, start_week: 9, slots: [{ ...MON_4_5, day_of_week: 2 }, WED_10_11] }), later(approver));
    const approve = await run(approveScheduleRequest("change-1"), approver);
    expect(failure(approve)[0]).toBeInstanceOf(ConflictError);
    expect(db.changes.find((c) => c.id === "change-1")!.status).toBe("pending");
    const reject = await run(rejectScheduleRequest("change-1", null), approver);
    expect(Exit.isSuccess(reject)).toBe(true);
  });
});

describe("listScheduleRequests", () => {
  it("is for approvers only", async () => {
    expect(failure(await run(listScheduleRequests(), tl))[0]).toBeInstanceOf(ForbiddenError);
  });

  it("shows each request as a before and after of the schedule in effect at its start week", async () => {
    await run(submitScheduleChange("S1", move));
    const exit = await run(listScheduleRequests(), approver);
    expect(Exit.isSuccess(exit) && exit.value.requests).toEqual([
      expect.objectContaining({
        id: "change-1",
        scholar_name: "Ann Scholar",
        requested_by_name: "Tia Leader",
        start_week: 5,
        out_of_date: false,
        required: { front_desk: 60, study_session: 60 },
        before: [MON_3_4, WED_10_11],
        after: [MON_4_5, WED_10_11],
      }),
    ]);
  });
});

describe("getScholarSchedule", () => {
  it("reports the weeks, history with diffs, base_version and what the caller may do", async () => {
    await run(submitScheduleChange("S1", move));
    const exit = await run(getScholarSchedule("S1"), tl);
    if (!Exit.isSuccess(exit)) throw new Error("expected success");
    const schedule = exit.value;
    expect(schedule).toMatchObject({
      scholar_name: "Ann Scholar",
      required: { front_desk: 60, study_session: 60 },
      today: "2026-09-21",
      current_week: 4,
      base_version: IMPORTED_AT,
      can_approve: false,
      pending: { id: "change-1", is_mine: true, out_of_date: false, removed: [MON_3_4], added: [MON_4_5] },
    });
    expect(schedule.weeks[0]).toEqual({ week: 1, start_date: "2026-08-31", end_date: "2026-09-06" });
    expect(schedule.history.map((h) => h.id)).toEqual(["change-1", "import-S1"]);
    expect(schedule.history[1]).toMatchObject({ imported: true, requested_by_name: null });

    const asOther = await run(getScholarSchedule("S1"), otherTl);
    expect(Exit.isSuccess(asOther) && asOther.value.pending?.is_mine).toBe(false);
    const asApprover = await run(getScholarSchedule("S1"), approver);
    expect(Exit.isSuccess(asApprover) && asApprover.value.can_approve).toBe(true);
  });

  it("fails for an unknown scholar", async () => {
    expect(failure(await run(getScholarSchedule("nobody")))[0]).toMatchObject({ _tag: "NotFoundError" });
  });
});
