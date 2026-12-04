import { Effect, Exit } from "effect";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrentCaller, type Caller } from "../context/current-caller.js";

type Row = Record<string, unknown>;

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Row[]>,
  nextId: 1,
}));

/** A tiny in-memory Postgres: just the query-builder calls the tutoring service makes. */
vi.mock("../supabase/client.js", () => {
  const ok = (data: unknown) => ({ data, error: null });
  const defaults: Record<string, () => Row> = {
    tutors: () => ({ active: true, courses: [] }),
    tutoring_sessions: () => ({ archived_at: null }),
  };
  const conflictKey = (table: string, onConflict?: string): string[] =>
    onConflict ? onConflict.split(",") : table === "tutors" ? ["id"] : ["id"];

  const from = (table: string) => {
    const rows = () => (state.tables[table] ??= []);
    let op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
    let payload: Row | Row[] = [];
    let options: { onConflict?: string; ignoreDuplicates?: boolean } = {};
    const filters: ((row: Row) => boolean)[] = [];
    const matching = () => rows().filter((row) => filters.every((test) => test(row)));
    const withId = (row: Row): Row => ({
      ...(defaults[table]?.() ?? {}),
      ...(["tutors", "tutoring_sessions", "tutoring_availability"].includes(table) ? { id: `id-${state.nextId++}` } : {}),
      ...row,
    });

    const execute = () => {
      if (op === "select") return ok(matching().map((row) => ({ ...row })));
      if (op === "insert") {
        const inserted = (Array.isArray(payload) ? payload : [payload]).map(withId);
        rows().push(...inserted);
        return ok(inserted.map((row) => ({ ...row })));
      }
      if (op === "update") {
        const hit = matching();
        for (const row of hit) Object.assign(row, payload);
        return ok(hit.map((row) => ({ ...row })));
      }
      if (op === "upsert") {
        const keys = conflictKey(table, options.onConflict);
        for (const incoming of Array.isArray(payload) ? payload : [payload]) {
          const existing = rows().find((row) => keys.every((key) => row[key] === incoming[key]));
          if (!existing) rows().push(withId(incoming));
          else if (!options.ignoreDuplicates) Object.assign(existing, incoming);
        }
        return ok(null);
      }
      state.tables[table] = rows().filter((row) => !filters.every((test) => test(row)));
      return ok(null);
    };

    const builder = {
      select: () => builder,
      insert: (value: Row | Row[]) => ((op = "insert"), (payload = value), builder),
      update: (value: Row) => ((op = "update"), (payload = value), builder),
      upsert: (value: Row | Row[], opts?: typeof options) => ((op = "upsert"), (payload = value), (options = opts ?? {}), builder),
      delete: () => ((op = "delete"), builder),
      eq: (column: string, value: unknown) => (filters.push((row) => row[column] === value), builder),
      in: (column: string, values: unknown[]) => (filters.push((row) => values.includes(row[column])), builder),
      is: (column: string, value: unknown) => (filters.push((row) => (row[column] ?? null) === value), builder),
      gte: (column: string, value: string) => (filters.push((row) => String(row[column]) >= value), builder),
      lte: (column: string, value: string) => (filters.push((row) => String(row[column]) <= value), builder),
      then: (resolve: (value: unknown) => unknown) => resolve(execute()),
    };
    return builder;
  };
  return { getTypedServiceRoleClient: () => ({ from }) };
});

import {
  addSessionScholar,
  archiveSession,
  cancelOccurrence,
  createSession,
  createTutor,
  getMine,
  getOverview,
  markAbsent,
  markComing,
  putMine,
  uncancelOccurrence,
} from "../services/tutoring.service.js";

const profile = (overrides: Record<string, unknown>) => ({
  id: "auth-user-1",
  first_name: "Test",
  last_name: "User",
  full_name: null,
  program_role: "Scholar",
  app_role: null as string | null,
  teams: [] as string[],
  emails: null as string[] | null,
  student_id: null as string | null,
  ...overrides,
});

const callerWith = (overrides: Record<string, unknown>): Caller => {
  const p = profile(overrides);
  return {
    userId: p.id,
    email: null,
    actorId: p.student_id,
    profile: p,
    realProfile: p,
    activeTestProfileId: null,
    isActingAsTestProfile: false,
    // Fri 2026-12-04 21:00 Eastern
    asOf: new Date("2026-12-05T02:00:00.000Z"),
  };
};

const manager = callerWith({ app_role: "developer", id: "emmanuel" });
const viewer = callerWith({ app_role: "team_leader" });
const scholarOne = callerWith({ student_id: "s1", id: "scholar-1" });
const scholarTwo = callerWith({ student_id: "s2", id: "scholar-2" });
const janeCaller = callerWith({ emails: ["Jane.Doe@umd.edu"], id: "jane" });
const samCaller = callerWith({ emails: ["sam@umd.edu"], id: "sam" });

const run = <A, E>(effect: Effect.Effect<A, E, CurrentCaller>, caller: Caller) =>
  Effect.runPromiseExit(Effect.provideService(effect, CurrentCaller, caller));

const failureTag = (exit: Exit.Exit<unknown, unknown>): string | undefined => {
  if (!Exit.isFailure(exit)) return undefined;
  const reason = exit.cause.reasons.find((r) => r._tag === "Fail");
  return reason && reason._tag === "Fail" ? (reason.error as { _tag: string })._tag : "Die";
};

const succeeded = <A>(exit: Exit.Exit<A, unknown>): A => {
  if (!Exit.isSuccess(exit)) throw new Error(`expected success, got ${JSON.stringify(exit)}`);
  return exit.value;
};

const table = (name: string) => state.tables[name] ?? [];

beforeEach(() => {
  state.nextId = 1;
  state.tables = {
    semesters: [{ id: 7, name: "Fall 2026", start_date: "2026-08-31", end_date: "2026-12-18", is_active: true }],
    tutors: [
      { id: "jane", first_name: "Jane", last_name: "Doe", email: "jane.doe@umd.edu", courses: ["MATH140", "MATH141"], active: true },
      { id: "sam", first_name: "Sam", last_name: "Roe", email: "sam@umd.edu", courses: ["CHEM131"], active: true },
    ],
    user_roster: [
      { uid: "s1", first_name: "Ada", last_name: "Lovelace", email: "ada@terpmail.umd.edu" },
      { uid: "s2", first_name: "Bo", last_name: "Peep", email: "bo@terpmail.umd.edu" },
    ],
    tutoring_sessions: [
      // Weekly Friday 2-3 PM with Jane.
      { id: "fri", semester_id: 7, tutor_id: "jane", weekday: 5, one_off_date: null, start_time: "14:00:00", end_time: "15:00:00", location: "MMH 1101", archived_at: null },
    ],
    tutoring_session_scholars: [{ session_id: "fri", scholar_uid: "s1" }],
    tutoring_cancellations: [],
    tutoring_absences: [],
    tutoring_needs: [{ scholar_uid: "s1", semester_id: 7, courses: ["MATH140"] }],
    tutoring_availability: [
      { id: "a1", semester_id: 7, scholar_uid: "s1", tutor_id: null, weekday: 5, start_time: "13:00:00", end_time: "16:00:00" },
      { id: "a2", semester_id: 7, scholar_uid: null, tutor_id: "jane", weekday: 5, start_time: "13:00:00", end_time: "17:00:00" },
    ],
  };
});

describe("overview access", () => {
  it("refuses a scholar and a tutor", async () => {
    expect(failureTag(await run(getOverview(), scholarOne))).toBe("ForbiddenError");
    expect(failureTag(await run(getOverview(), janeCaller))).toBe("ForbiddenError");
  });

  it("shows a team leader the same data without management", async () => {
    const asViewer = succeeded(await run(getOverview(), viewer));
    const asManager = succeeded(await run(getOverview(), manager));
    expect([asViewer.can_manage, asManager.can_manage]).toEqual([false, true]);
    expect(asViewer.sessions).toEqual(asManager.sessions);
  });
});

describe("overview content", () => {
  it("lists today's sessions, the announcement, matches and uncovered courses", async () => {
    table("tutoring_needs").push({ scholar_uid: "s2", semester_id: 7, courses: ["PHYS161"] });
    const overview = succeeded(await run(getOverview(), manager));

    expect(overview.today.date).toBe("2026-12-04");
    expect(overview.today.occurrences.map((o) => [o.tutor_name, o.start_time, o.status, o.expected_count])).toEqual([
      ["Jane Doe", "14:00", "scheduled", 1],
    ]);
    expect(overview.today.announcement).toBe(
      "Tutoring today (Fri Dec 4)\n• 2:00–3:00 PM — Jane Doe (MATH140, MATH141) — MMH 1101",
    );
    expect(overview.matches[0]?.name).toBe("Ada Lovelace");
    expect(overview.matches[0]?.sessions[0]).toMatchObject({ session_id: "fri", already_on: true });
    expect(overview.coverage[0]).toEqual({ course: "PHYS161", scholars_needing: 1, tutors_exact: 0, tutors_department: 0 });
    expect(overview.sessions[0]?.upcoming.map((o) => o.date)).toEqual(["2026-12-04", "2026-12-11"]);
  });

  it("drops a cancelled session from the announcement but still lists it", async () => {
    succeeded(await run(cancelOccurrence("fri", "2026-12-04", "Sick"), janeCaller));
    const overview = succeeded(await run(getOverview(), manager));
    expect(overview.today.occurrences[0]).toMatchObject({ status: "cancelled", cancel_reason: "Sick" });
    expect(overview.today.announcement).toBe("No tutoring today (Fri Dec 4)");
  });
});

describe("cancelling a date", () => {
  it("lets the session's tutor and a manager cancel, and is safe to repeat", async () => {
    succeeded(await run(cancelOccurrence("fri", "2026-12-11", null), janeCaller));
    succeeded(await run(cancelOccurrence("fri", "2026-12-11", null), manager));
    expect(table("tutoring_cancellations")).toHaveLength(1);
    expect(table("tutoring_cancellations")[0]).toMatchObject({ session_id: "fri", date: "2026-12-11", cancelled_by: "emmanuel" });
  });

  it("refuses another tutor, a scholar and a team leader, without writing", async () => {
    for (const caller of [samCaller, scholarOne, viewer]) {
      expect(failureTag(await run(cancelOccurrence("fri", "2026-12-11", null), caller))).toBe("ForbiddenError");
    }
    expect(table("tutoring_cancellations")).toHaveLength(0);
  });

  it("un-cancels, and rejects a date the session does not meet", async () => {
    succeeded(await run(cancelOccurrence("fri", "2026-12-11", null), janeCaller));
    succeeded(await run(uncancelOccurrence("fri", "2026-12-11"), janeCaller));
    expect(table("tutoring_cancellations")).toHaveLength(0);
    expect(failureTag(await run(cancelOccurrence("fri", "2026-12-12", null), janeCaller))).toBe("ValidationError");
    expect(failureTag(await run(cancelOccurrence("fri", "2027-01-08", null), janeCaller))).toBe("ValidationError");
  });

  it("answers not found for an archived session", async () => {
    succeeded(await run(archiveSession("fri"), manager));
    expect(failureTag(await run(cancelOccurrence("fri", "2026-12-11", null), manager))).toBe("NotFoundError");
  });
});

describe("a scholar saying not coming", () => {
  it("works only on a session they are expected on", async () => {
    expect(failureTag(await run(markAbsent("fri", "2026-12-11"), scholarTwo))).toBe("ForbiddenError");
    expect(failureTag(await run(markAbsent("fri", "2026-12-11"), janeCaller))).toBe("ForbiddenError");
    expect(table("tutoring_absences")).toHaveLength(0);

    succeeded(await run(markAbsent("fri", "2026-12-11"), scholarOne));
    succeeded(await run(markAbsent("fri", "2026-12-11"), scholarOne));
    expect(table("tutoring_absences")).toEqual([{ session_id: "fri", date: "2026-12-11", scholar_uid: "s1" }]);
  });

  it("shows up in my upcoming list, lowers the expected count, and can be undone", async () => {
    succeeded(await run(markAbsent("fri", "2026-12-11"), scholarOne));
    const mine = succeeded(await run(getMine(), scholarOne));
    expect(mine.upcoming.map((o) => [o.date, o.not_coming, o.expected_count])).toEqual([
      ["2026-12-04", false, 1],
      ["2026-12-11", true, 0],
    ]);
    succeeded(await run(markComing("fri", "2026-12-11"), scholarOne));
    expect(table("tutoring_absences")).toHaveLength(0);
  });
});

describe("adding a tutor", () => {
  const input = { first_name: "New", last_name: "Tutor", email: "new@umd.edu", courses: ["PHYS161"] };

  it("creates the tutor and one roster row so they can sign in", async () => {
    const tutor = succeeded(await run(createTutor(input), manager));
    expect(tutor).toMatchObject({ email: "new@umd.edu", courses: ["PHYS161"], active: true });
    const added = table("user_roster").filter((row) => row.email === "new@umd.edu");
    expect(added).toEqual([
      { first_name: "New", last_name: "Tutor", email: "new@umd.edu", program_role: "Tutor", status: "tutor", app_role: null },
    ]);
  });

  it("skips the roster insert when the email already has a roster row", async () => {
    table("user_roster").push({ uid: "u9", email: "new@umd.edu", first_name: "New", last_name: "Tutor" });
    succeeded(await run(createTutor(input), manager));
    expect(table("user_roster").filter((row) => row.email === "new@umd.edu")).toHaveLength(1);
  });

  it("refuses non-managers and a repeated email", async () => {
    expect(failureTag(await run(createTutor(input), viewer))).toBe("ForbiddenError");
    expect(failureTag(await run(createTutor(input), scholarOne))).toBe("ForbiddenError");
    expect(failureTag(await run(createTutor({ ...input, email: "sam@umd.edu" }), manager))).toBe("ConflictError");
  });
});

describe("sessions and scholars", () => {
  const weekly = { tutor_id: "sam", weekday: 2, one_off_date: null, start_time: "16:00", end_time: "17:00", location: "MMH 1102" };

  it("creates a weekly session and a one-off in the semester, recording who created it", async () => {
    const { id } = succeeded(await run(createSession(weekly), manager));
    expect(table("tutoring_sessions").find((row) => row.id === id)).toMatchObject({ semester_id: 7, created_by: "emmanuel" });
    succeeded(await run(createSession({ ...weekly, weekday: null, one_off_date: "2026-12-08" }), manager));
  });

  it("rejects a one-off outside the semester and an inactive tutor, and refuses non-managers", async () => {
    const outside = { ...weekly, weekday: null, one_off_date: "2027-02-01" };
    expect(failureTag(await run(createSession(outside), manager))).toBe("ValidationError");
    table("tutors")[1]!.active = false;
    expect(failureTag(await run(createSession(weekly), manager))).toBe("ValidationError");
    expect(failureTag(await run(createSession(weekly), janeCaller))).toBe("ForbiddenError");
  });

  it("adds an expected scholar once and refuses an unknown scholar", async () => {
    succeeded(await run(addSessionScholar("fri", "s2"), manager));
    succeeded(await run(addSessionScholar("fri", "s2"), manager));
    expect(table("tutoring_session_scholars").map((row) => row.scholar_uid)).toEqual(["s1", "s2"]);
    expect(failureTag(await run(addSessionScholar("fri", "nobody"), manager))).toBe("NotFoundError");
    expect(failureTag(await run(addSessionScholar("fri", "s2"), janeCaller))).toBe("ForbiddenError");
  });
});

describe("my courses and availability", () => {
  const input = {
    courses: ["MATH140", "PHYS161"],
    availability: [
      { weekday: 2, start_time: "16:00", end_time: "17:30" },
      { weekday: 4, start_time: "10:00", end_time: "11:00" },
    ],
  };

  it("replaces a scholar's needs and availability, and gives the same result when repeated", async () => {
    succeeded(await run(putMine(input), scholarOne));
    succeeded(await run(putMine(input), scholarOne));
    const mine = succeeded(await run(getMine(), scholarOne));
    expect(mine.role).toBe("scholar");
    expect(mine.courses).toEqual(["MATH140", "PHYS161"]);
    expect(mine.availability).toEqual(input.availability);
    expect(table("tutoring_availability").filter((row) => row.scholar_uid === "s1")).toHaveLength(2);
  });

  it("replaces a tutor's courses and leaves other people's availability alone", async () => {
    succeeded(await run(putMine({ courses: ["MATH140"], availability: [] }), janeCaller));
    const mine = succeeded(await run(getMine(), janeCaller));
    expect(mine.role).toBe("tutor");
    expect(mine.courses).toEqual(["MATH140"]);
    expect(mine.availability).toEqual([]);
    expect(table("tutoring_availability").some((row) => row.scholar_uid === "s1")).toBe(true);
  });

  it("refuses someone who is neither a tutor nor a scholar", async () => {
    const nobody = callerWith({ app_role: null, student_id: null });
    expect(failureTag(await run(putMine(input), nobody))).toBe("ForbiddenError");
    expect(failureTag(await run(getMine(), nobody))).toBe("ForbiddenError");
  });

  it("shows a tutor their own sessions only", async () => {
    const jane = succeeded(await run(getMine(), janeCaller));
    const sam = succeeded(await run(getMine(), samCaller));
    expect(jane.upcoming.map((o) => o.session_id)).toEqual(["fri", "fri"]);
    expect(sam.upcoming).toEqual([]);
  });
});
