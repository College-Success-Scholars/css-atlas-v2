/**
 * @file program-data-export.service.ts
 * @module backend/services
 *
 * The semester program-health export: every log and form the program tracks
 * for one semester, one CSV per source, zipped. Reads with the service-role
 * client because the endpoint is developer-only and the export must not come
 * back silently short where a table's RLS is narrower than its readers.
 *
 * ## Responsibilities
 * - List semesters
 * - Read each source for a semester's window, in pages
 * - Serialize rows to CSV and zip them with a README
 *
 * ## What does NOT belong here
 * - Access control (the contract says developer)
 * - Any summary math: the export is raw rows, analysis happens in a spreadsheet
 */
import { Effect } from "effect";
import { strToU8, zipSync } from "fflate";
import type { DownloadFile } from "@css-atlas/shared/contract";
import type { SemesterSummary } from "@css-atlas/shared/contracts/program-data";
import { addEasternCalendarDays, easternIsoDate, parseEasternDate } from "@css-atlas/shared/eastern-time";
import { CurrentCaller } from "../context/current-caller.js";
import { getSupabaseServiceRoleClient } from "../supabase/client.js";
import { NotFoundError } from "../utils/domain-error.js";

type Row = Record<string, unknown>;

interface SemesterRow {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export const listSemesters = (): Effect.Effect<SemesterSummary[]> =>
  Effect.gen(function* () {
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseServiceRoleClient()
        .from("semesters")
        .select("id, name, start_date, end_date, is_active")
        .order("start_date", { ascending: false }),
    );
    if (error) return yield* Effect.die(error);
    return ((data ?? []) as SemesterRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      startDate: row.start_date,
      endDate: row.end_date,
      isActive: row.is_active,
    }));
  });

/**
 * The semester's window: from its first day to the end of its last day, in
 * Eastern time. Timestamps compare as ISO instants, date columns as dates.
 */
export interface SemesterWindow {
  semesterId: number;
  startDate: string;
  endDate: string;
  startsAt: string;
  endsBefore: string;
}

export function semesterWindow(row: Pick<SemesterRow, "id" | "start_date" | "end_date">): SemesterWindow {
  return {
    semesterId: row.id,
    startDate: row.start_date,
    endDate: row.end_date,
    startsAt: parseEasternDate(row.start_date).toISOString(),
    endsBefore: addEasternCalendarDays(parseEasternDate(row.end_date), 1).toISOString(),
  };
}

/** How one source is filtered to a semester. */
type Scope =
  | { by: "timestamp"; column: string }
  | { by: "date"; column: string }
  | { by: "semester" }
  | { by: "none" };

interface Source {
  file: string;
  table: string;
  description: string;
  scope: Scope;
  /** Columns in output order; also the stable sort key's tiebreaker. */
  order: string[];
  select?: string;
}

/** Every source in the export, in README order. */
export const SOURCES: readonly Source[] = [
  {
    file: "roster.csv",
    table: "user_roster",
    description: "Current roster (not a snapshot from the semester): role, cohort, majors, teams, hour requirements.",
    scope: { by: "none" },
    select:
      "uid, first_name, last_name, email, status, app_role, program_role, cohort, majors, minors, teams, fd_required, ss_required, mentee_count",
    order: ["id"],
  },
  {
    file: "mentor_mentee.csv",
    table: "mentor_mentee",
    description: "Current mentor/mentee pairs (mentor_id is the mentor's profile id).",
    scope: { by: "none" },
    order: ["id"],
  },
  {
    file: "front_desk_logs.csv",
    table: "front_desk_logs",
    description: "Front desk sign-ins and sign-outs.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "study_session_logs.csv",
    table: "study_session_logs",
    description: "Study session sign-ins and sign-outs.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "traffic.csv",
    table: "traffic",
    description: "Room traffic sign-ins (visit type and duration).",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "daily_scholar_activity.csv",
    table: "daily_scholar_activity",
    description: "Minutes per scholar per day per source, derived from the front desk and study session logs.",
    scope: { by: "date", column: "activity_date" },
    order: ["activity_date", "scholar_uid", "log_source"],
  },
  {
    file: "scholar_weekly_stats.csv",
    table: "scholar_weekly_stats",
    description: "Per scholar per campus week: hours completion, form submissions, flags.",
    scope: { by: "semester" },
    order: ["week_num", "scholar_uid"],
  },
  {
    file: "scholar_week_excuses.csv",
    table: "scholar_week_excuses",
    description: "Excused minutes recorded against a scholar's week.",
    scope: { by: "date", column: "week_start" },
    order: ["week_start", "scholar_uid", "kind"],
  },
  {
    file: "traffic_weekly_summary.csv",
    table: "traffic_weekly_summary",
    description: "Room traffic totals per campus week.",
    scope: { by: "semester" },
    order: ["week_num"],
  },
  {
    file: "mcf_mentee_check_ins.csv",
    table: "mcf_form_logs",
    description: "Mentee check-in forms (MCF) submitted by mentors.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "wahf_weekly_academic_health.csv",
    table: "whaf_form_logs",
    description: "Weekly academic health forms (WAHF): missed classes and assignments, grades, course changes.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "wpl_weekly_professional_logs.csv",
    table: "wpl_form_logs",
    description: "Weekly professional logs (WPL): hours worked, projects.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "am_pm_checklists.csv",
    table: "am_pm_form_logs",
    description: "AM/PM shift checklists submitted by team leaders.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "tutor_reports.csv",
    table: "tutor_report_logs",
    description: "Tutor session reports.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "tutoring_sessions.csv",
    table: "tutoring_sessions",
    description: "Recurring tutoring sessions scheduled this semester.",
    scope: { by: "semester" },
    order: ["created_at", "id"],
  },
  {
    file: "opportunity_outcomes.csv",
    table: "opportunity_outcomes",
    description: "Career outcomes (internships, offers, programs) recorded this semester.",
    scope: { by: "timestamp", column: "created_at" },
    order: ["created_at", "id"],
  },
  {
    file: "semester_breaks.csv",
    table: "semester_breaks",
    description: "Breaks in this semester (no hours owed).",
    scope: { by: "semester" },
    order: ["start_date", "id"],
  },
];

/** PostgREST caps a response at 1,000 rows by default, so read in pages until one comes back short. */
const PAGE = 1000;

async function readSource(source: Source, window: SemesterWindow): Promise<Row[]> {
  const supabase = getSupabaseServiceRoleClient();
  const rows: Row[] = [];
  for (let offset = 0; ; offset += PAGE) {
    let query = supabase.from(source.table).select<string, Row>(source.select ?? "*");
    const { scope } = source;
    if (scope.by === "timestamp") query = query.gte(scope.column, window.startsAt).lt(scope.column, window.endsBefore);
    if (scope.by === "date") query = query.gte(scope.column, window.startDate).lte(scope.column, window.endDate);
    if (scope.by === "semester") query = query.eq("semester_id", window.semesterId);
    for (const column of source.order) query = query.order(column);
    const { data, error } = await query.range(offset, offset + PAGE - 1);
    if (error) throw new Error(`${source.table}: ${error.message}`);
    const page = data ?? [];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

function csvCell(value: unknown): string {
  if (value == null) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** RFC 4180 CSV with a header row. Columns default to the first row's; no columns means an empty file. */
export function toCsv(rows: readonly Row[], columns: readonly string[] = Object.keys(rows[0] ?? {})): string {
  if (columns.length === 0) return "";
  const lines = [columns.map(csvCell).join(",")];
  for (const row of rows) lines.push(columns.map((column) => csvCell(row[column])).join(","));
  return `${lines.join("\r\n")}\r\n`;
}

function readme(semester: SemesterRow, window: SemesterWindow, counts: Map<string, number>, asOf: Date): string {
  const lines = [
    `CSS Atlas program-health export: ${semester.name}`,
    `Semester dates: ${semester.start_date} to ${semester.end_date} (Eastern time)`,
    `Exported: ${asOf.toISOString()}`,
    "",
    "Logs and forms are included when they were submitted between the semester's first and last day.",
    "Scholar IDs (uid / scholar_uid / mentee_uid) join every file to roster.csv.",
    "",
    "Files:",
  ];
  for (const source of SOURCES) {
    lines.push(`- ${source.file} (${counts.get(source.file) ?? 0} rows): ${source.description}`);
  }
  lines.push(`- tutoring_session_scholars.csv (${counts.get("tutoring_session_scholars.csv") ?? 0} rows): Which scholars are in each tutoring session.`);
  lines.push("", `Window used for timestamps: ${window.startsAt} to ${window.endsBefore} (UTC).`);
  return `${lines.join("\r\n")}\r\n`;
}

async function readTutoringSessionScholars(sessionIds: string[]): Promise<Row[]> {
  if (sessionIds.length === 0) return [];
  const supabase = getSupabaseServiceRoleClient();
  const rows: Row[] = [];
  for (let start = 0; start < sessionIds.length; start += 200) {
    const chunk = sessionIds.slice(start, start + 200);
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await supabase
        .from("tutoring_session_scholars")
        .select<string, Row>("session_id, scholar_uid")
        .in("session_id", chunk)
        .order("session_id")
        .order("scholar_uid")
        .range(offset, offset + PAGE - 1);
      if (error) throw new Error(`tutoring_session_scholars: ${error.message}`);
      const page = data ?? [];
      rows.push(...page);
      if (page.length < PAGE) break;
    }
  }
  return rows;
}

export function exportFilename(semesterName: string, asOf: Date): string {
  const slug = semesterName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `css-program-health-${slug || "semester"}-${easternIsoDate(asOf)}.zip`;
}

export const exportSemester = (
  semesterId: number,
): Effect.Effect<DownloadFile, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { asOf } = yield* CurrentCaller;
    const { data: semester, error } = yield* Effect.promise(async () =>
      getSupabaseServiceRoleClient()
        .from("semesters")
        .select("id, name, start_date, end_date, is_active")
        .eq("id", semesterId)
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!semester) return yield* new NotFoundError({ resource: "semester", id: String(semesterId) });

    const row = semester as SemesterRow;
    const window = semesterWindow(row);
    const tables = yield* Effect.promise(() => Promise.all(SOURCES.map((source) => readSource(source, window))));
    const sessionIds = (tables[SOURCES.findIndex((s) => s.table === "tutoring_sessions")] ?? []).map((r) => String(r.id));
    const sessionScholars = yield* Effect.promise(() => readTutoringSessionScholars(sessionIds));

    const files: Record<string, Uint8Array> = {};
    const counts = new Map<string, number>();
    SOURCES.forEach((source, index) => {
      const rows = tables[index] ?? [];
      counts.set(source.file, rows.length);
      const columns = source.select?.split(",").map((column) => column.trim());
      files[source.file] = strToU8(toCsv(rows, columns));
    });
    counts.set("tutoring_session_scholars.csv", sessionScholars.length);
    files["tutoring_session_scholars.csv"] = strToU8(toCsv(sessionScholars, ["session_id", "scholar_uid"]));
    files["README.txt"] = strToU8(readme(row, window, counts, asOf));

    return {
      contentType: "application/zip",
      filename: exportFilename(row.name, asOf),
      body: zipSync(files, { level: 6 }),
    };
  });
