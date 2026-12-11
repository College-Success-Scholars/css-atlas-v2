import express from "express";
import { strFromU8, unzipSync } from "fflate";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;

/** An in-memory stand-in for the PostgREST builder: the filters, ordering and paging the export uses. */
const { db, fakeClient } = vi.hoisted(() => {
  const db: Record<string, Row[]> = {};
  function builder(table: string, columns: string) {
    let rows = [...(db[table] ?? [])];
    const keys: { column: string; ascending: boolean }[] = [];
    const sorted = () =>
      [...rows].sort((a, b) => {
        for (const { column, ascending } of keys) {
          if (String(a[column]) !== String(b[column])) return (String(a[column]) < String(b[column])) === ascending ? -1 : 1;
        }
        return 0;
      });
    const project = (list: Row[]) =>
      columns === "*"
        ? list
        : list.map((row) => Object.fromEntries(columns.split(",").map((c) => [c.trim(), row[c.trim()]])));
    const api = {
      gte: (c: string, v: string) => ((rows = rows.filter((r) => String(r[c]) >= v)), api),
      lte: (c: string, v: string) => ((rows = rows.filter((r) => String(r[c]) <= v)), api),
      lt: (c: string, v: string) => ((rows = rows.filter((r) => String(r[c]) < v)), api),
      eq: (c: string, v: unknown) => ((rows = rows.filter((r) => r[c] === v)), api),
      in: (c: string, vs: unknown[]) => ((rows = rows.filter((r) => vs.includes(r[c]))), api),
      order: (column: string, options?: { ascending?: boolean }) => (
        keys.push({ column, ascending: options?.ascending ?? true }), api
      ),
      range: async (from: number, to: number) => ({ data: project(sorted().slice(from, Math.min(to + 1, from + 1000))), error: null }),
      maybeSingle: async () => ({ data: project(rows)[0] ?? null, error: null }),
      // PostgREST answers at most 1,000 rows however the query is written.
      then: (resolve: (v: unknown) => unknown) => resolve({ data: project(sorted().slice(0, 1000)), error: null }),
    };
    return api;
  }
  const fakeClient = { from: (table: string) => ({ select: (columns = "*") => builder(table, columns) }) };
  return { db, fakeClient };
});

vi.mock("../supabase/client.js", () => ({ getSupabaseServiceRoleClient: () => fakeClient }));

import { programDataEndpoints } from "../controllers/program-data.controller.js";
import { errorHandler } from "../http/error-handler.js";
import { toCsv } from "../services/program-data-export.service.js";

function app() {
  const server = express();
  for (const { contract, handle } of programDataEndpoints) server.get(contract.path, handle);
  server.use(errorHandler);
  return server;
}

async function download(path: string) {
  return request(app())
    .get(path)
    .buffer(true)
    .parse((response, done) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk: Buffer) => chunks.push(chunk));
      response.on("end", () => done(null, Buffer.concat(chunks)));
    });
}

function csvRows(files: Record<string, Uint8Array>, name: string): string[] {
  const file = files[name];
  if (!file) throw new Error(`missing ${name}`);
  return strFromU8(file).trimEnd().split("\r\n");
}

describe("semester program-health export", () => {
  beforeEach(() => {
    for (const key of Object.keys(db)) delete db[key];
    db.semesters = [
      { id: 1, name: "Spring 2026", start_date: "2026-01-12", end_date: "2026-05-08", is_active: false },
      { id: 2, name: "Fall 2026", start_date: "2026-08-31", end_date: "2026-12-11", is_active: true },
    ];
  });

  it("lists semesters newest first", async () => {
    const res = await request(app()).get("/api/program-data/semesters");
    expect(res.status).toBe(200);
    expect(res.body.data.map((s: { name: string }) => s.name)).toEqual(["Fall 2026", "Spring 2026"]);
  });

  it("zips one CSV per source, keeping only rows inside the semester's Eastern-time window", async () => {
    db.front_desk_logs = [
      // 2026-08-31 00:30 Eastern: first day, kept.
      { id: "a", created_at: "2026-08-31T04:30:00+00:00", scholar_uid: "111", action_type: "sign_in" },
      // 2026-12-11 23:30 Eastern: last day, kept.
      { id: "b", created_at: "2026-12-12T04:30:00+00:00", scholar_uid: "111", action_type: "sign_out" },
      // 2026-12-12 00:30 Eastern: after the semester.
      { id: "c", created_at: "2026-12-12T05:30:00+00:00", scholar_uid: "111", action_type: "sign_in" },
      // Spring.
      { id: "d", created_at: "2026-03-01T15:00:00+00:00", scholar_uid: "111", action_type: "sign_in" },
    ];
    db.scholar_weekly_stats = [
      { semester_id: 2, week_num: 3, scholar_uid: "111", fd_minutes: 120 },
      { semester_id: 1, week_num: 3, scholar_uid: "111", fd_minutes: 60 },
    ];
    db.whaf_form_logs = [
      { id: "w", created_at: "2026-09-10T15:00:00+00:00", scholar_uid: "111", missed_classes: 'Said "none", honestly', assignment_grades: { math: "A" } },
    ];
    db.tutoring_sessions = [{ id: "s1", semester_id: 2, created_at: "2026-09-01T00:00:00+00:00", tutor_id: "t" }];
    db.tutoring_session_scholars = [
      { session_id: "s1", scholar_uid: "111" },
      { session_id: "other", scholar_uid: "222" },
    ];
    db.user_roster = [{ id: 1, uid: "111", first_name: "Ada", last_name: "L", phone_number: "555" }];

    const res = await download("/api/program-data/semesters/2/export");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("application/zip");
    expect(res.headers["content-disposition"]).toMatch(/^attachment; filename="css-program-health-fall-2026-\d{4}-\d{2}-\d{2}\.zip"$/);

    const files = unzipSync(new Uint8Array(res.body as Buffer));
    expect(Object.keys(files)).toEqual(expect.arrayContaining(["README.txt", "mcf_mentee_check_ins.csv", "am_pm_checklists.csv", "wpl_weekly_professional_logs.csv"]));

    const frontDesk = csvRows(files, "front_desk_logs.csv");
    expect(frontDesk.slice(1).map((line) => line.split(",")[0])).toEqual(["a", "b"]);

    expect(csvRows(files, "scholar_weekly_stats.csv")).toHaveLength(2);
    expect(csvRows(files, "wahf_weekly_academic_health.csv")[1]).toContain('"Said ""none"", honestly"');
    expect(csvRows(files, "wahf_weekly_academic_health.csv")[1]).toContain('"{""math"":""A""}"');
    expect(csvRows(files, "tutoring_session_scholars.csv")).toEqual(["session_id,scholar_uid", "s1,111"]);

    const roster = csvRows(files, "roster.csv");
    expect(roster[0]).not.toContain("phone_number");
    expect(roster[1]).toMatch(/^111,Ada,L,/);

    // A source with no rows in the window is an empty file, not a missing one.
    expect(strFromU8(files["traffic.csv"] ?? new Uint8Array([1]))).toBe("");
    expect(strFromU8(files["README.txt"] ?? new Uint8Array())).toContain("front_desk_logs.csv (2 rows)");
  });

  it("reads past PostgREST's 1,000-row page", async () => {
    db.traffic = Array.from({ length: 2500 }, (_, i) => ({
      id: i + 1,
      created_at: `2026-09-15T15:${String(Math.floor(i / 60) % 60).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}+00:00`,
      uid: "111",
    }));
    const res = await download("/api/program-data/semesters/2/export");
    const files = unzipSync(new Uint8Array(res.body as Buffer));
    expect(csvRows(files, "traffic.csv")).toHaveLength(2501);
  });

  it("reads every tutoring enrollment, even past 1,000 for one batch of sessions", async () => {
    db.tutoring_sessions = [{ id: "s1", semester_id: 2, created_at: "2026-09-01T00:00:00+00:00", tutor_id: "t" }];
    db.tutoring_session_scholars = Array.from({ length: 1200 }, (_, i) => ({ session_id: "s1", scholar_uid: String(1000 + i) }));
    const res = await download("/api/program-data/semesters/2/export");
    const files = unzipSync(new Uint8Array(res.body as Buffer));
    expect(csvRows(files, "tutoring_session_scholars.csv")).toHaveLength(1201);
  });

  it("404s an unknown semester", async () => {
    const res = await request(app()).get("/api/program-data/semesters/99/export");
    expect(res.status).toBe(404);
  });
});

describe("toCsv", () => {
  it("quotes commas, quotes and newlines and leaves nulls empty", () => {
    expect(toCsv([{ a: "x,y", b: null, c: "line\nbreak" }])).toBe('a,b,c\r\n"x,y",,"line\nbreak"\r\n');
  });
});
