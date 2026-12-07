import { Effect, Exit } from "effect";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrentCaller, type Caller } from "../context/current-caller.js";
import { ForbiddenError, NotFoundError } from "../utils/domain-error.js";

type Call = { table: string; op: string; value?: unknown; filters: [string, string, unknown][] };

const mocks = vi.hoisted(() => ({
  calls: [] as Call[],
  /** Result per terminal call, keyed "table.op"; an op's result may be a queue of results. */
  results: {} as Record<string, { data: unknown; error: unknown } | { data: unknown; error: unknown }[]>,
}));

vi.mock("../supabase/client.js", () => ({
  getSupabaseClient: () => ({
    rpc: async (fn: string) => {
      mocks.calls.push({ table: fn, op: "rpc", filters: [] });
      return mocks.results[`rpc.${fn}`] ?? { data: [], error: null };
    },
    from: (table: string) => {
      const call: Call = { table, op: "select", filters: [] };
      mocks.calls.push(call);
      const result = () => {
        const entry = mocks.results[`${table}.${call.op}`];
        if (Array.isArray(entry)) return entry.shift() ?? { data: null, error: null };
        return entry ?? { data: null, error: null };
      };
      const builder = {
        select: () => builder,
        insert: (value: unknown) => ((call.op = "insert"), (call.value = value), builder),
        update: (value: unknown) => ((call.op = "update"), (call.value = value), builder),
        upsert: (value: unknown) => ((call.op = "upsert"), (call.value = value), builder),
        eq: (column: string, value: unknown) => (call.filters.push(["eq", column, value]), builder),
        is: (column: string, value: unknown) => (call.filters.push(["is", column, value]), builder),
        single: async () => result(),
        maybeSingle: async () => result(),
        then: (resolve: (value: unknown) => unknown) => resolve(result()),
      };
      return builder;
    },
  }),
}));

import {
  approveOpportunity,
  buildBoard,
  createOpportunity,
  listOpportunities,
  EMPTY_PREFERENCES,
  removeOpportunity,
  reportOpportunityOutcome,
  saveOpportunityPreferences,
  updateOpportunity,
} from "../services/opportunity.service.js";

const profile = (overrides: Record<string, unknown>) => ({
  id: "me",
  first_name: "Test",
  last_name: "Scholar",
  full_name: null,
  program_role: "Scholar",
  app_role: null as string | null,
  teams: [] as string[],
  emails: null,
  student_id: "117000001",
  ...overrides,
});

const callerWith = (appRole: string | null): Caller => ({
  userId: "me",
  email: "me@terpmail.umd.edu",
  actorId: "117000001",
  profile: profile({ app_role: appRole }),
  realProfile: profile({ app_role: appRole }),
  activeTestProfileId: null,
  isActingAsTestProfile: false,
  // 2026-12-04 21:00 Eastern is already 12-05 in UTC.
  asOf: new Date("2026-12-05T02:00:00.000Z"),
});
const scholar = callerWith(null);
const teamLeader = callerWith("team_leader");

const run = <A, E>(effect: Effect.Effect<A, E, CurrentCaller>, caller: Caller) =>
  Effect.runPromiseExit(Effect.provideService(effect, CurrentCaller, caller));

const row = (id: number, overrides: Record<string, unknown> = {}) => ({
  id,
  title: `Role ${id}`,
  organization: "Org",
  type: "internship",
  link: "https://example.com/apply",
  description: null,
  deadline: null as string | null,
  deadline_rolling: false,
  pay_min: null,
  pay_max: null,
  pay_unit: null,
  location: null,
  work_mode: null,
  majors: [] as string[],
  class_years: [] as string[],
  tags: [] as string[],
  industries: [] as string[],
  experience_required: null as string | null,
  status: "approved",
  created_at: "2026-12-01T12:00:00.000Z",
  created_by: "someone-else",
  poster: { first_name: "Ana", last_name: "Lee" },
  ...overrides,
});

const input = {
  title: "Data Science Intern",
  organization: "NIH",
  type: "internship" as const,
  link: "https://nih.gov/apply",
  description: null,
  deadline: "2027-01-15",
  deadline_rolling: false,
  pay_min: 20,
  pay_max: 25,
  pay_unit: "hourly" as const,
  location: "Bethesda, MD",
  work_mode: "hybrid" as const,
  majors: ["Biology"],
  class_years: ["junior" as const],
  tags: ["Health", "health", "data"],
  industries: ["data_science" as const],
  experience_required: null,
};

beforeEach(() => {
  mocks.calls = [];
  mocks.results = {};
});

describe("buildBoard", () => {
  const today = "2026-12-04";
  const base = {
    userId: "me",
    canReview: false,
    myFields: [] as const,
    preferences: EMPTY_PREFERENCES,
    cohort: null,
    trackRecord: [] as string[],
    today,
    asOf: new Date("2026-12-05T02:00:00.000Z"),
  };

  it("with nothing known, ranks closing-soon posts first, then by deadline, expired last", () => {
    const board = buildBoard({
      ...base,
      rows: [
        row(1, { deadline: null }),
        row(2, { deadline: "2026-12-20" }),
        row(3, { deadline: "2026-12-03" }),
        row(4, { deadline: "2026-12-04" }),
        row(5, { deadline: "2026-11-01", deadline_rolling: true }),
      ],
    });
    expect(board.opportunities.map((o) => [o.id, o.is_expired])).toEqual([
      [4, false],
      [2, false],
      [5, false],
      [1, false],
      [3, true],
    ]);
  });

  it("puts a place CSS scholars got into above a newer, closer-deadline post elsewhere", () => {
    const board = buildBoard({
      ...base,
      trackRecord: ["Capital One"],
      rows: [
        row(1, { organization: "Random Tech Co", location: "Phoenix, AZ", deadline: "2026-12-10" }),
        row(2, { organization: "Capital One", location: "McLean, VA", created_at: "2026-10-01T12:00:00.000Z" }),
      ],
    });
    expect(board.opportunities.map((o) => o.id)).toEqual([2, 1]);
    expect(board.opportunities[0]?.relevance.reasons).toEqual(["CSS scholars got in before", "Near campus"]);
    expect(board.opportunities[0]?.is_new).toBe(false);
  });

  it("adds industry and major matches without hiding anything, and slots in something different", () => {
    const rows = [1, 2, 3, 4, 5, 6].map((id) =>
      row(id, id === 6 ? { industries: ["finance"] } : { industries: ["technology"] }),
    );
    const board = buildBoard({
      ...base,
      myFields: ["life_sciences"],
      preferences: { ...EMPTY_PREFERENCES, industries: ["technology"] },
      rows,
    });
    expect(board.opportunities).toHaveLength(6);
    expect(board.opportunities[4]).toMatchObject({ id: 6, relevance: { exploration: true } });
    expect(board.opportunities[0]?.relevance.reasons).toContain("Matches Technology");
  });

  it("keeps posts closed to the scholar's class year last", () => {
    const board = buildBoard({
      ...base,
      cohort: 2025,
      rows: [row(1, { class_years: ["senior"] }), row(2, { class_years: ["sophomore"] })],
    });
    expect(board.opportunities.map((o) => [o.id, o.relevance.gated])).toEqual([
      [2, false],
      [1, true],
    ]);
    expect(board.opportunities[0]?.relevance.reasons).toContain("Open to sophomores");
  });

  it("shows a scholar only their own pending posts", () => {
    const rows = [row(1, { status: "pending", created_by: "me" }), row(2, { status: "pending" })];
    const mine = buildBoard({ ...base, rows });
    expect(mine.pending.map((o) => o.id)).toEqual([1]);
    expect(mine.opportunities).toEqual([]);

    const reviewer = buildBoard({ ...base, rows, canReview: true });
    expect(reviewer.pending.map((o) => o.id)).toEqual([1, 2]);
  });

  it("marks the caller's own posts and names the poster", () => {
    const board = buildBoard({ ...base, rows: [row(1, { created_by: "me" })] });
    expect(board.opportunities[0]).toMatchObject({ is_mine: true, posted_by_name: "Ana Lee" });
  });
});

describe("listOpportunities", () => {
  it("lists live rows only and opens on the caller's fields", async () => {
    mocks.results["career_opportunities.select"] = {
      data: [row(1, { majors: ["Computing & Data", "Biological Sciences"] })],
      error: null,
    };
    const csScholar: Caller = { ...scholar, profile: profile({ majors: ["Computer Science", "Econonics"] }) };
    const exit = await run(listOpportunities(), csScholar);
    expect(exit).toEqual(
      Exit.succeed(expect.objectContaining({ can_review: false, my_fields: ["computing", "business"] })),
    );
    if (Exit.isSuccess(exit)) {
      expect(exit.value.opportunities[0]?.fields).toEqual(["computing", "life_sciences"]);
    }
    expect(mocks.calls[0]?.filters).toContainEqual(["is", "deleted_at", null]);
  });
});

describe("saveOpportunityPreferences", () => {
  it("upserts the caller's own row and drops duplicates", async () => {
    const saved = {
      profile_id: "me",
      industries: ["healthcare"],
      exploring: false,
      skills: ["research"],
      experience: "none",
      completed: true,
      updated_at: "2026-12-05T02:00:00.000Z",
    };
    mocks.results["opportunity_preferences.upsert"] = { data: saved, error: null };
    const exit = await run(
      saveOpportunityPreferences({
        industries: ["healthcare", "healthcare"],
        exploring: false,
        skills: ["research"],
        experience: "none",
        completed: true,
      }),
      scholar,
    );
    expect(exit).toEqual(
      Exit.succeed({ industries: ["healthcare"], exploring: false, skills: ["research"], experience: "none", completed: true }),
    );
    expect(mocks.calls[0]?.value).toMatchObject({ profile_id: "me", industries: ["healthcare"] });
  });
});

describe("reportOpportunityOutcome", () => {
  it("records the post's organization for the caller this year", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 7, organization: "Capital One", title: "Tech Internship" }, error: null };
    mocks.results["opportunity_outcomes.insert"] = { data: { id: 1 }, error: null };
    const exit = await run(reportOpportunityOutcome(7), scholar);
    expect(exit).toEqual(Exit.succeed({ id: 1 }));
    expect(mocks.calls[1]?.value).toMatchObject({
      organization: "Capital One",
      opportunity_id: 7,
      year: 2026,
      profile_id: "me",
      source: "board",
    });
  });
});

describe("createOpportunity", () => {
  it("holds a scholar's post for review", async () => {
    mocks.results["career_opportunities.insert"] = { data: { id: 7 }, error: null };
    const exit = await run(createOpportunity(input), scholar);
    expect(exit).toEqual(Exit.succeed({ id: 7, status: "pending" }));
    expect(mocks.calls[0]?.value).toMatchObject({ status: "pending", created_by: "me", tags: ["health", "data"] });
    expect(mocks.calls[0]?.value).not.toHaveProperty("reviewed_by");
  });

  it("publishes a team leader's post at once", async () => {
    mocks.results["career_opportunities.insert"] = { data: { id: 8 }, error: null };
    const exit = await run(createOpportunity(input), teamLeader);
    expect(exit).toEqual(Exit.succeed({ id: 8, status: "approved" }));
    expect(mocks.calls[0]?.value).toMatchObject({
      status: "approved",
      reviewed_by: "me",
      reviewed_at: "2026-12-05T02:00:00.000Z",
    });
  });

  it("drops pay amounts for an unpaid post", async () => {
    mocks.results["career_opportunities.insert"] = { data: { id: 9 }, error: null };
    await run(createOpportunity({ ...input, pay_unit: "unpaid" }), scholar);
    expect(mocks.calls[0]?.value).toMatchObject({ pay_min: null, pay_max: null });
  });
});

describe("updateOpportunity", () => {
  it("sends a scholar's edit of an approved post back for review", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "approved", created_by: "me" }, error: null };
    mocks.results["career_opportunities.update"] = { data: { id: 1 }, error: null };
    const exit = await run(updateOpportunity(1, input), scholar);
    expect(exit).toEqual(Exit.succeed({ id: 1, status: "pending" }));
    expect(mocks.calls[1]?.value).toMatchObject({ status: "pending", reviewed_by: null });
  });

  it("keeps a team leader's own post live", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "approved", created_by: "me" }, error: null };
    mocks.results["career_opportunities.update"] = { data: { id: 1 }, error: null };
    const exit = await run(updateOpportunity(1, input), teamLeader);
    expect(exit).toEqual(Exit.succeed({ id: 1, status: "approved" }));
  });

  it("refuses to edit someone else's post, even for a team leader, without writing", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "approved", created_by: "other" }, error: null };
    const exit = await run(updateOpportunity(1, input), teamLeader);
    expect(Exit.isFailure(exit) && exit.cause.reasons.some((r) => r._tag === "Fail" && r.error instanceof ForbiddenError)).toBe(true);
    expect(mocks.calls).toHaveLength(1);
  });
});

describe("removeOpportunity", () => {
  it("soft deletes the caller's own post", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "approved", created_by: "me" }, error: null };
    mocks.results["career_opportunities.update"] = { data: { id: 1 }, error: null };
    const exit = await run(removeOpportunity(1), scholar);
    expect(exit).toEqual(Exit.succeed({ id: 1 }));
    expect(mocks.calls[1]?.value).toEqual({ deleted_at: "2026-12-05T02:00:00.000Z", deleted_by: "me" });
  });

  it("lets a team leader remove (reject) anyone's post", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "pending", created_by: "other" }, error: null };
    mocks.results["career_opportunities.update"] = { data: { id: 1 }, error: null };
    expect(await run(removeOpportunity(1), teamLeader)).toEqual(Exit.succeed({ id: 1 }));
  });

  it("refuses a scholar removing someone else's post", async () => {
    mocks.results["career_opportunities.select"] = { data: { id: 1, status: "approved", created_by: "other" }, error: null };
    const exit = await run(removeOpportunity(1), scholar);
    expect(Exit.isFailure(exit) && exit.cause.reasons.some((r) => r._tag === "Fail" && r.error instanceof ForbiddenError)).toBe(true);
    expect(mocks.calls).toHaveLength(1);
  });

  it("answers NotFound for a post already removed", async () => {
    mocks.results["career_opportunities.select"] = { data: null, error: null };
    const exit = await run(removeOpportunity(1), scholar);
    expect(exit).toEqual(Exit.fail(new NotFoundError({ resource: "Opportunity", id: "1" })));
  });
});

describe("approveOpportunity", () => {
  it("approves only a live pending post and records the reviewer", async () => {
    mocks.results["career_opportunities.update"] = { data: { id: 3 }, error: null };
    const exit = await run(approveOpportunity(3), teamLeader);
    expect(exit).toEqual(Exit.succeed({ id: 3, status: "approved" }));
    expect(mocks.calls[0]?.filters).toEqual(
      expect.arrayContaining([
        ["eq", "status", "pending"],
        ["is", "deleted_at", null],
      ]),
    );
    expect(mocks.calls[0]?.value).toMatchObject({ status: "approved", reviewed_by: "me" });
  });

  it("answers NotFound when the post is no longer pending", async () => {
    mocks.results["career_opportunities.update"] = { data: null, error: null };
    const exit = await run(approveOpportunity(3), teamLeader);
    expect(exit).toEqual(Exit.fail(new NotFoundError({ resource: "Pending opportunity", id: "3" })));
  });
});
