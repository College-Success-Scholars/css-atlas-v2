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
      overlaps: (column: string, values: unknown[]) =>
        (filters.push((row) => ((row[column] as unknown[] | null) ?? []).some((value) => values.includes(value))), builder),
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
  createSession,
  createTutor,
  createTutorProfile,
  getMine,
  getOverview,
  getTutorInvite,
  putMine,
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

/** A signed-in user who has no profile yet, signing in with `email`. */
const newUser = (email: string | null, id = "new-user"): Caller => ({
  ...callerWith({ id }),
  email,
  profile: null,
  realProfile: null,
});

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
    profiles: [],
    user_roster: [
      { uid: "s1", first_name: "Ada", last_name: "Lovelace", email: "ada@terpmail.umd.edu" },
      { uid: "s2", first_name: "Bo", last_name: "Peep", email: "bo@terpmail.umd.edu" },
    ],
    tutoring_sessions: [
      // Weekly Friday 2-3 PM with Jane.
      { id: "fri", semester_id: 7, tutor_id: "jane", weekday: 5, start_time: "14:00:00", end_time: "15:00:00", archived_at: null },
    ],
    tutoring_session_scholars: [{ session_id: "fri", scholar_uid: "s1" }],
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
  it("lists matches, uncovered courses and the weekly sessions with their scholars", async () => {
    table("tutoring_needs").push({ scholar_uid: "s2", semester_id: 7, courses: ["PHYS161"] });
    const overview = succeeded(await run(getOverview(), manager));

    expect(overview.matches[0]?.name).toBe("Ada Lovelace");
    expect(overview.matches[0]?.sessions[0]).toMatchObject({ session_id: "fri", already_on: true });
    expect(overview.coverage[0]).toEqual({ course: "PHYS161", scholars_needing: 1, tutors_exact: 0, tutors_department: 0 });
    expect(overview.sessions).toEqual([
      {
        id: "fri",
        tutor_id: "jane",
        tutor_name: "Jane Doe",
        courses: ["MATH140", "MATH141"],
        weekday: 5,
        start_time: "14:00",
        end_time: "15:00",
        scholars: [{ uid: "s1", name: "Ada Lovelace" }],
      },
    ]);
  });

  it("leaves an archived session out", async () => {
    succeeded(await run(archiveSession("fri"), manager));
    expect(succeeded(await run(getOverview(), manager)).sessions).toEqual([]);
  });
});

describe("adding a tutor", () => {
  const input = { first_name: "New", last_name: "Tutor", email: "new@umd.edu", courses: ["PHYS161"] };

  it("creates the tutor and leaves the scholar roster alone", async () => {
    const rosterBefore = table("user_roster").length;
    const tutor = succeeded(await run(createTutor(input), manager));
    expect(tutor).toMatchObject({ email: "new@umd.edu", courses: ["PHYS161"], active: true });
    expect(table("tutors").some((row) => row.email === "new@umd.edu")).toBe(true);
    expect(table("user_roster")).toHaveLength(rosterBefore);
  });

  it("refuses non-managers and a repeated email", async () => {
    expect(failureTag(await run(createTutor(input), viewer))).toBe("ForbiddenError");
    expect(failureTag(await run(createTutor(input), scholarOne))).toBe("ForbiddenError");
    expect(failureTag(await run(createTutor({ ...input, email: "sam@umd.edu" }), manager))).toBe("ConflictError");
  });
});

describe("sessions and scholars", () => {
  const weekly = { tutor_id: "sam", weekday: 2, start_time: "16:00", end_time: "17:00" };

  it("creates a weekly session in the active semester, recording who created it", async () => {
    const { id } = succeeded(await run(createSession(weekly), manager));
    expect(table("tutoring_sessions").find((row) => row.id === id)).toMatchObject({ semester_id: 7, weekday: 2, created_by: "emmanuel" });
  });

  it("rejects an inactive tutor and refuses non-managers", async () => {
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

  it("lists a scholar's weekly slots without other scholars, and a tutor's with their expected scholars", async () => {
    succeeded(await run(addSessionScholar("fri", "s2"), manager));
    const scholar = succeeded(await run(getMine(), scholarOne));
    expect(scholar.sessions).toEqual([
      { id: "fri", weekday: 5, start_time: "14:00", end_time: "15:00", tutor_name: "Jane Doe", courses: ["MATH140", "MATH141"], scholars: [] },
    ]);
    const tutor = succeeded(await run(getMine(), janeCaller));
    expect(tutor.sessions.map((session) => session.scholars)).toEqual([["Ada Lovelace", "Bo Peep"]]);
  });

  it("shows each person only the slots they are part of", async () => {
    expect(succeeded(await run(getMine(), scholarTwo)).sessions).toEqual([]);
    expect(succeeded(await run(getMine(), samCaller)).sessions).toEqual([]);
  });
});

describe("tutor sign-up profile", () => {
  const confirmed = { first_name: "Jane", last_name: "D." };

  it("creates a Tutor profile for a matching email, ignoring case", async () => {
    const result = succeeded(await run(createTutorProfile(confirmed), newUser("Jane.Doe@umd.edu", "jane-auth")));
    expect(result).toEqual(confirmed);
    expect(table("profiles")).toEqual([
      expect.objectContaining({
        id: "jane-auth",
        first_name: "Jane",
        last_name: "D.",
        program_role: "Tutor",
        app_role: null,
        emails: ["jane.doe@umd.edu"],
        student_id: null,
        cohort: null,
      }),
    ]);
  });

  it("lets the new profile use the tutoring page as a tutor", async () => {
    succeeded(await run(createTutorProfile(confirmed), newUser("jane.doe@umd.edu", "jane-auth")));
    const created = table("profiles")[0]!;
    const mine = succeeded(await run(getMine(), callerWith(created)));
    expect(mine.role).toBe("tutor");
    expect(mine.courses).toEqual(["MATH140", "MATH141"]);
  });

  it("refuses an email that is not a tutor's, an inactive tutor, and a missing email, without writing", async () => {
    table("tutors")[1]!.active = false;
    for (const email of ["stranger@umd.edu", "sam@umd.edu", null]) {
      expect(failureTag(await run(createTutorProfile(confirmed), newUser(email)))).toBe("ForbiddenError");
    }
    expect(table("profiles")).toHaveLength(0);
  });

  it("refuses a caller who already has a profile", async () => {
    expect(failureTag(await run(createTutorProfile(confirmed), janeCaller))).toBe("ConflictError");
    expect(failureTag(await run(createTutorProfile(confirmed), scholarOne))).toBe("ConflictError");
    expect(table("profiles")).toHaveLength(0);
  });

  it("offers the tutor form only for an active tutor's email", async () => {
    expect(succeeded(await run(getTutorInvite(), newUser("JANE.DOE@umd.edu")))).toEqual({ tutor: { first_name: "Jane", last_name: "Doe" } });
    expect(succeeded(await run(getTutorInvite(), newUser("ada@terpmail.umd.edu")))).toEqual({ tutor: null });
    table("tutors")[0]!.active = false;
    expect(succeeded(await run(getTutorInvite(), newUser("jane.doe@umd.edu")))).toEqual({ tutor: null });
  });

  it("shows the coordinator who has signed up", async () => {
    table("profiles").push({ id: "sam-auth", emails: ["sam@umd.edu"] });
    const tutors = succeeded(await run(getOverview(), manager)).tutors;
    expect(tutors.map((tutor) => [tutor.email, tutor.signed_up])).toEqual([
      ["jane.doe@umd.edu", false],
      ["sam@umd.edu", true],
    ]);
  });
});
