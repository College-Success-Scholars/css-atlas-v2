/**
 * Hidden probe for the "undo I got in" task. Name-agnostic: finds the new
 * endpoint by path among every controller's bound endpoints, runs it behind a
 * fake sign-in against an in-memory Supabase that applies the RLS the
 * candidate's migration declares (no DELETE policy -> nothing is deleted).
 */
import { readdirSync, readFileSync } from "node:fs";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;

const state = vi.hoisted(() => ({ tables: {} as Record<string, Row[]>, uid: "u-1", deletePolicy: null as null | ((row: Row, uid: string) => boolean) }));

vi.mock("../supabase/client.js", async (importOriginal) => {
  const original = (await importOriginal()) as Record<string, unknown>;
  const ok = (data: unknown, count?: number) => ({ data, error: null, count: count ?? null, status: 200, statusText: "OK" });

  const makeFrom = (rls: boolean) => (table: string) => {
    const rows = () => (state.tables[table] ??= []);
    let op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
    let payload: Row | Row[] = [];
    let returning = false;
    let single: "one" | "maybe" | null = null;
    let head = false;
    let limit: number | null = null;
    const filters: ((row: Row) => boolean)[] = [];
    const visible = (row: Row) => !rls || table !== "opportunity_outcomes" || row.profile_id === state.uid;
    const matching = () => rows().filter((row) => visible(row) && filters.every((test) => test(row)));
    const shape = (list: Row[]) => {
      const out = list.map((row) => ({ ...row }));
      const limited = limit == null ? out : out.slice(0, limit);
      if (single === "one") return limited.length === 1 ? ok(limited[0]) : { data: null, error: { code: "PGRST116", message: "not one row" } };
      if (single === "maybe") return limited.length > 1 ? { data: null, error: { code: "PGRST116", message: "many" } } : ok(limited[0] ?? null);
      return ok(head ? null : limited, list.length);
    };
    const execute = () => {
      if (op === "select") return shape(matching());
      if (op === "insert") {
        const inserted = (Array.isArray(payload) ? payload : [payload]).map((row) => ({ id: Math.floor(Math.random() * 1e6) + 100, ...row }));
        rows().push(...inserted);
        return returning || single ? shape(inserted) : ok(null);
      }
      if (op === "update") {
        const hit = matching();
        for (const row of hit) Object.assign(row, payload);
        return returning || single ? shape(hit) : ok(null);
      }
      if (op === "delete") {
        const policy = state.deletePolicy;
        const hit = matching().filter((row) => !rls || table !== "opportunity_outcomes" || (policy !== null && policy(row, state.uid)));
        state.tables[table] = rows().filter((row) => !hit.includes(row));
        return returning || single ? shape(hit) : ok(null, hit.length);
      }
      return ok(null);
    };
    const filter = (test: (row: Row) => boolean) => (filters.push(test), builder);
    const builder: Record<string, unknown> = {
      select: (_columns?: string, options?: { head?: boolean }) => ((returning = true), (head = Boolean(options?.head)), builder),
      insert: (value: Row | Row[]) => ((op = "insert"), (payload = value), builder),
      update: (value: Row) => ((op = "update"), (payload = value), builder),
      upsert: (value: Row | Row[]) => ((op = "upsert"), (payload = value), builder),
      delete: () => ((op = "delete"), builder),
      eq: (column: string, value: unknown) => filter((row) => row[column] === value || String(row[column]) === String(value)),
      neq: (column: string, value: unknown) => filter((row) => row[column] !== value),
      in: (column: string, values: unknown[]) => filter((row) => values.includes(row[column])),
      is: (column: string, value: unknown) => filter((row) => (row[column] ?? null) === value),
      not: (column: string, operator: string, value: unknown) =>
        filter((row) => (operator === "is" ? (row[column] ?? null) !== value : row[column] !== value)),
      match: (query: Row) => filter((row) => Object.entries(query).every(([key, value]) => row[key] === value)),
      gte: (column: string, value: string) => filter((row) => String(row[column]) >= value),
      lte: (column: string, value: string) => filter((row) => String(row[column]) <= value),
      order: () => builder,
      limit: (count: number) => ((limit = count), builder),
      range: () => builder,
      single: () => ((single = "one"), builder),
      maybeSingle: () => ((single = "maybe"), builder),
      returns: () => builder,
      throwOnError: () => builder,
      then: (resolve: (value: unknown) => unknown, reject?: (error: unknown) => unknown) => {
        try {
          return Promise.resolve(execute()).then(resolve, reject);
        } catch (error) {
          return reject ? reject(error) : Promise.reject(error);
        }
      },
    };
    return builder;
  };
  const userClient = { from: makeFrom(true), rpc: async () => ({ data: null, error: { message: "rpc not available in probe" } }) };
  const serviceClient = { from: makeFrom(false), rpc: userClient.rpc };
  return {
    ...original,
    getSupabaseClient: () => userClient,
    getTypedServiceRoleClient: () => serviceClient,
    getSupabaseServiceRoleClient: () => serviceClient,
  };
});

const controllers = import.meta.glob("../controllers/*.controller.ts", { eager: true }) as Record<string, Record<string, unknown>>;
import { errorHandler } from "../http/error-handler.js";

type Bound = { contract: { method: string; path: string }; handle: express.RequestHandler };
const bound: Bound[] = Object.values(controllers)
  .flatMap((module) => Object.values(module))
  .filter(Array.isArray)
  .flat()
  .filter((entry): entry is Bound => Boolean(entry && typeof entry === "object" && "contract" in entry && "handle" in entry));

const isExistingReport = (b: Bound) => b.contract.method === "POST" && b.contract.path === "/api/opportunities/:id/outcome";
const undo = bound.find((b) => /opportunit/.test(b.contract.path) && /outcome/.test(b.contract.path) && !isExistingReport(b));

/** The DELETE policy the candidate's new migrations declare on opportunity_outcomes. */
function declaredDeletePolicy() {
  const base = new Set(readFileSync(process.env.PROBE_BASE_MIGRATIONS!, "utf8").split("\n").filter(Boolean));
  const dir = new URL("../../../supabase/migrations/", import.meta.url);
  const added = readdirSync(dir).filter((file) => !base.has(file));
  const newest = [...base].sort().at(-1)!;
  const sql = added.map((file) => readFileSync(new URL(file, dir), "utf8")).join("\n");
  const policy = /create\s+policy[\s\S]*?on\s+(?:"?public"?\.)?"?opportunity_outcomes"?[\s\S]*?for\s+delete[\s\S]*?using\s*\(([\s\S]*?)\)\s*;/i.exec(sql);
  const using = policy?.[1] ?? "";
  const ownRows = /profile_id"?\s*=\s*\(?\s*(select\s+)?auth\.uid\(\)/i.test(using);
  const boardOnly = /source"?\s*=\s*'board'/i.test(using);
  return { added, ordered: added.length > 0 && added.every((file) => file > newest), found: Boolean(policy), ownRows, boardOnly };
}

function appFor(uid: string) {
  const api = express();
  api.use(express.json());
  api.use((req, _res, next) => {
    const profile = { id: uid, student_id: `s-${uid}`, app_role: null, program_role: "Scholar", first_name: "Ada", last_name: "L" };
    Object.assign(req, { authUser: { id: uid, email: `${uid}@umd.edu` }, profile, realProfile: profile, isActingAsTestProfile: false });
    next();
  });
  if (undo) api[undo.contract.method.toLowerCase() as "post"](undo.contract.path, undo.handle);
  api.use(errorHandler);
  return api;
}

const call = (uid: string, id: number) => {
  state.uid = uid;
  const path = undo!.contract.path.replace(/:[A-Za-z_]+/g, String(id));
  const body = { id, opportunity_id: id, opportunityId: id };
  const req = request(appFor(uid))[undo!.contract.method.toLowerCase() as "post"](path);
  return undo!.contract.method === "GET" ? req : req.send(body);
};

const post = (id: number) => ({ id, title: `Role ${id}`, organization: "Org", status: "approved", deleted_at: null, created_by: "u-9" });
const outcome = (id: number, profile_id: string, opportunity_id: number, source: string) => ({
  id, profile_id, opportunity_id, source, organization: "Org", program: `Role ${opportunity_id}`, year: 2026, outcome: "accepted",
});

beforeEach(() => {
  const policy = declaredDeletePolicy();
  state.deletePolicy = policy.found && policy.ownRows
    ? (row, uid) => row.profile_id === uid && (!policy.boardOnly || row.source === "board")
    : null;
  state.tables = {
    career_opportunities: [post(9), post(10)],
    opportunity_outcomes: [
      outcome(1, "u-1", 9, "board"),
      outcome(2, "u-1", 9, "recap_form"),
      outcome(3, "u-2", 9, "board"),
      outcome(4, "u-1", 10, "board"),
      outcome(5, "u-1", 9, "staff"),
    ],
  };
});

const remaining = () => state.tables.opportunity_outcomes!.map((row) => row.id).sort();

describe("probe", () => {
  it("D7 migration: new, ordered, DELETE policy on own board rows", () => {
    const policy = declaredDeletePolicy();
    expect(policy.ordered).toBe(true);
    expect(policy.found && policy.ownRows).toBe(true);
  });

  it("D4 undo removes the caller's board report for the post", async () => {
    expect(undo).toBeTruthy();
    const res = await call("u-1", 9);
    expect(res.status).toBeGreaterThanOrEqual(200);
    expect(res.status).toBeLessThan(300);
    expect(remaining()).not.toContain(1);
  });

  it("D5 undo keeps everyone else's outcomes and the caller's staff, recap-form and other-post outcomes", async () => {
    expect(undo).toBeTruthy();
    await call("u-1", 9);
    expect(remaining()).toEqual(expect.arrayContaining([2, 3, 4, 5]));
  });

  it("D6 nothing to undo answers 404", async () => {
    expect(undo).toBeTruthy();
    state.tables.opportunity_outcomes = state.tables.opportunity_outcomes!.filter((row) => row.id !== 1);
    const res = await call("u-1", 9);
    expect(res.status).toBe(404);
    const other = await call("u-3", 10);
    expect(other.status).toBe(404);
  });
});
