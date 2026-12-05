import { Effect, Exit } from "effect";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrentCaller, type Caller } from "../context/current-caller.js";
import { NotFoundError } from "../utils/domain-error.js";

type Call = { table: string; op: string; value?: unknown; filters: [string, string, unknown][] };

const mocks = vi.hoisted(() => ({
  calls: [] as Call[],
  /** Result per table for the terminal call, keyed "table.op". */
  results: {} as Record<string, { data: unknown; error: unknown }>,
}));

vi.mock("../supabase/client.js", () => ({
  getSupabaseClient: () => ({
    from: (table: string) => {
      const call: Call = { table, op: "select", filters: [] };
      mocks.calls.push(call);
      const result = () => mocks.results[`${table}.${call.op}`] ?? { data: null, error: null };
      const builder = {
        select: () => builder,
        insert: (value: unknown) => ((call.op = "insert"), (call.value = value), builder),
        update: (value: unknown) => ((call.op = "update"), (call.value = value), builder),
        upsert: (value: unknown) => ((call.op = "upsert"), (call.value = value), builder),
        delete: () => ((call.op = "delete"), builder),
        eq: (column: string, value: unknown) => (call.filters.push(["eq", column, value]), builder),
        is: (column: string, value: unknown) => (call.filters.push(["is", column, value]), builder),
        not: (column: string, op: string, value: unknown) => (call.filters.push(["not", column, value]), builder),
        single: async () => result(),
        maybeSingle: async () => result(),
        then: (resolve: (value: unknown) => unknown) => resolve(result()),
      };
      return builder;
    },
  }),
}));

import {
  archiveAssignment,
  buildAssignmentList,
  createAssignment,
  listAssignments,
  setAssignmentCompletion,
  updateAssignment,
} from "../services/assignment.service.js";
import { easternIsoDate } from "@css-atlas/shared/eastern-time";

const profile = (overrides: Record<string, unknown>) => ({
  id: "auth-user-1",
  first_name: "Test",
  last_name: "Leader",
  full_name: null,
  program_role: "Scholar",
  app_role: "team_leader",
  teams: [] as string[],
  emails: null,
  student_id: "117000001",
  ...overrides,
});

const callerWith = (overrides: Partial<Caller>): Caller => ({
  userId: "auth-user-1",
  email: "tl@terpmail.umd.edu",
  actorId: "117000001",
  profile: profile({}),
  realProfile: profile({}),
  activeTestProfileId: null,
  isActingAsTestProfile: false,
  // 2026-12-04 21:00 Eastern is already 12-05 in UTC.
  asOf: new Date("2026-12-05T02:00:00.000Z"),
  ...overrides,
});

const run = <A, E>(effect: Effect.Effect<A, E, CurrentCaller>, caller: Caller = callerWith({})) =>
  Effect.runPromiseExit(Effect.provideService(effect, CurrentCaller, caller));

const row = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  title: `Form ${id}`,
  form_url: "https://forms.gle/x",
  message: null,
  due_date: null as string | null,
  audience_teams: [] as string[],
  created_at: "2026-12-01T12:00:00.000Z",
  ...overrides,
});

const input = {
  title: "Gala sign-up",
  form_url: "https://forms.gle/gala",
  message: null,
  due_date: "2026-12-10",
  audience_teams: ["database"],
};

beforeEach(() => {
  mocks.calls = [];
  mocks.results = {};
});

describe("easternIsoDate", () => {
  it("uses the program-local day, not the UTC day", () => {
    expect(easternIsoDate(new Date("2026-12-05T02:00:00.000Z"))).toBe("2026-12-04");
  });
});

describe("buildAssignmentList", () => {
  const base = { completedIds: new Set<string>(), availableTeams: ["eboard", "database"], today: "2026-12-04" };

  it("shows a team leader only assignments for everyone or for one of their teams", () => {
    const list = buildAssignmentList({
      ...base,
      rows: [row("all"), row("db", { audience_teams: ["database"] }), row("eb", { audience_teams: ["eboard"] })],
      myTeams: ["database"],
      canManage: false,
    });
    expect(list.assignments.map((a) => a.id)).toEqual(["all", "db"]);
    expect(list.available_teams).toEqual([]);
  });

  it("shows a manager every assignment, marking which are theirs", () => {
    const list = buildAssignmentList({
      ...base,
      rows: [row("all"), row("eb", { audience_teams: ["eboard"] })],
      myTeams: [],
      canManage: true,
    });
    expect(list.assignments.map((a) => [a.id, a.assigned_to_me])).toEqual([
      ["all", true],
      ["eb", false],
    ]);
    expect(list.available_teams).toEqual(["database", "eboard"]);
  });

  it("orders by due date with undated last, flags past due, and marks the caller's done ones", () => {
    const list = buildAssignmentList({
      ...base,
      completedIds: new Set(["late"]),
      rows: [
        row("undated"),
        row("later", { due_date: "2026-12-20" }),
        row("late", { due_date: "2026-12-03" }),
        row("today", { due_date: "2026-12-04" }),
      ],
      myTeams: [],
      canManage: false,
    });
    expect(list.assignments.map((a) => [a.id, a.is_past_due, a.completed])).toEqual([
      ["late", true, true],
      ["today", false, false],
      ["later", false, false],
      ["undated", false, false],
    ]);
  });
});

describe("listAssignments", () => {
  it("filters by the effective profile's teams, so a test persona sees what that persona would", async () => {
    mocks.results["assignments.select"] = {
      data: [row("all"), row("db", { audience_teams: ["database"] })],
      error: null,
    };
    mocks.results["assignment_completions.select"] = { data: [{ assignment_id: "all" }], error: null };
    const persona = callerWith({
      profile: profile({ app_role: "team_leader", teams: [] }),
      realProfile: profile({ app_role: "developer" }),
      isActingAsTestProfile: true,
    });
    const exit = await run(listAssignments(), persona);
    expect(exit).toEqual(
      Exit.succeed(expect.objectContaining({ can_manage: false })),
    );
    if (Exit.isSuccess(exit)) {
      expect(exit.value.assignments.map((a) => [a.id, a.completed])).toEqual([["all", true]]);
    }
    const completionsCall = mocks.calls.find((c) => c.table === "assignment_completions");
    expect(completionsCall?.filters).toContainEqual(["eq", "profile_id", "auth-user-1"]);
  });
});

describe("writes", () => {
  it("records the creator and the source on create", async () => {
    mocks.results["assignments.insert"] = { data: { id: "new-id" }, error: null };
    const exit = await run(createAssignment(input));
    expect(exit).toEqual(Exit.succeed({ id: "new-id" }));
    expect(mocks.calls[0]?.value).toMatchObject({ ...input, source: "atlas", created_by: "auth-user-1" });
  });

  it("fails with NotFoundError when editing an archived or missing assignment", async () => {
    mocks.results["assignments.update"] = { data: null, error: null };
    const exit = await run(updateAssignment("missing", input));
    expect(exit).toEqual(Exit.fail(new NotFoundError({ resource: "Assignment", id: "missing" })));
  });

  it("archives with the request time", async () => {
    mocks.results["assignments.update"] = { data: { id: "a1" }, error: null };
    await run(archiveAssignment("a1"));
    expect(mocks.calls[0]?.value).toEqual({ archived_at: "2026-12-05T02:00:00.000Z" });
  });

  it("checks off for the signed-in user only", async () => {
    mocks.results["assignments.select"] = { data: { id: "a1" }, error: null };
    const exit = await run(setAssignmentCompletion("a1", true));
    expect(exit).toEqual(Exit.succeed({ id: "a1", completed: true }));
    expect(mocks.calls[1]).toMatchObject({
      table: "assignment_completions",
      op: "upsert",
      value: { assignment_id: "a1", profile_id: "auth-user-1" },
    });
  });

  it("unchecks by deleting the caller's own mark", async () => {
    mocks.results["assignments.select"] = { data: { id: "a1" }, error: null };
    await run(setAssignmentCompletion("a1", false));
    expect(mocks.calls[1]).toMatchObject({ table: "assignment_completions", op: "delete" });
    expect(mocks.calls[1]?.filters).toContainEqual(["eq", "profile_id", "auth-user-1"]);
  });

  it("refuses to check off an assignment the caller cannot see, without writing", async () => {
    mocks.results["assignments.select"] = { data: null, error: null };
    const exit = await run(setAssignmentCompletion("hidden", true));
    expect(exit).toEqual(Exit.fail(new NotFoundError({ resource: "Assignment", id: "hidden" })));
    expect(mocks.calls).toHaveLength(1);
  });

  it("treats a database error as a defect", async () => {
    mocks.results["assignments.insert"] = { data: null, error: { code: "23514", message: "check violation" } };
    const exit = await run(createAssignment(input));
    expect(Exit.isFailure(exit) && exit.cause.reasons.every((reason) => reason._tag === "Die")).toBe(true);
  });
});
