/**
 * @file performance.service.ts
 * @module backend/services
 *
 * Performance measurement: stores Web Vitals samples and daily active users,
 * and assembles the developer performance report (RED per route, Web Vitals
 * p75, slow queries from pg_stat_statements, HEART usage and MCF completion).
 *
 * web_vitals and app_usage_daily have no client RLS policies, so this service
 * reads and writes them with the service role. Neither table holds anything
 * but a user id and a date (usage) or an anonymous number and route (vitals).
 */
import { easternIsoDate } from "@css-atlas/shared/eastern-time";
import type {
  McfWeek,
  PerformanceReport,
  SlowQuery,
  UsageStats,
  WebVitalP75,
  WebVitalSample,
} from "@css-atlas/shared/contracts/metrics";
import { getSupabaseServiceRoleClient } from "../supabase/client.js";
import { summarizeRequests } from "../utils/request-metrics.js";
import { buildTeamLeaderFormStatsForWeek, countableFormRequired, getMcfFormLogsForWeekWithLate } from "./form-log.service.js";
import { dateToCampusWeek } from "./time.service.js";
import { fetchTeamLeaders } from "./user.service.js";

const API_WINDOW_MINUTES = 60;
const VITALS_DAYS = 28;
const MCF_WEEKS = 4;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Usage (HEART), per active user
// ---------------------------------------------------------------------------

const shiftDay = (isoDay: string, days: number) =>
  new Date(Date.parse(`${isoDay}T00:00:00Z`) + days * ONE_DAY_MS).toISOString().slice(0, 10);

const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : null);

/**
 * HEART usage from (user, day) rows. Windows end on `today`, inclusive:
 * DAU = today, WAU = last 7 days, MAU = last 28 days. Retention compares the
 * 7 days before this week with this week.
 */
export function summarizeUsage(
  rows: ReadonlyArray<{ user_id: string; day: string }>,
  today: string,
  roster: number,
): UsageStats {
  const usersSince = (fromDay: string, toDay = today) =>
    new Set(rows.filter((r) => r.day >= fromDay && r.day <= toDay).map((r) => r.user_id));

  const daily = usersSince(today);
  const weekly = usersSince(shiftDay(today, -6));
  const monthly = usersSince(shiftDay(today, -27));
  const lastWeek = usersSince(shiftDay(today, -13), shiftDay(today, -7));
  const returned = [...lastWeek].filter((id) => weekly.has(id)).length;

  return {
    dau: daily.size,
    wau: weekly.size,
    mau: monthly.size,
    roster,
    adoption: ratio(weekly.size, roster),
    stickiness: ratio(daily.size, monthly.size),
    weeklyRetention: ratio(returned, lastWeek.size),
  };
}

/** PostgREST caps a response at 1,000 rows by default, so read in pages until one comes back short. */
const USAGE_PAGE = 1000;

async function readUsageRows(sinceDay: string): Promise<{ user_id: string; day: string }[]> {
  const supabase = getSupabaseServiceRoleClient();
  const rows: { user_id: string; day: string }[] = [];
  for (let offset = 0; ; offset += USAGE_PAGE) {
    const { data, error } = await supabase
      .from("app_usage_daily")
      .select("user_id, day")
      .gte("day", sinceDay)
      .order("day")
      .order("user_id")
      .range(offset, offset + USAGE_PAGE - 1);
    if (error) throw error;
    const page = (data ?? []) as { user_id: string; day: string }[];
    rows.push(...page);
    if (page.length < USAGE_PAGE) return rows;
  }
}

async function readUsage(now: Date): Promise<UsageStats> {
  const today = easternIsoDate(now);
  const [rows, roster] = await Promise.all([
    readUsageRows(shiftDay(today, -27)),
    getSupabaseServiceRoleClient().from("user_roster").select("uid", { count: "exact", head: true }).ilike("status", "enrolled"),
  ]);
  if (roster.error) throw roster.error;
  return summarizeUsage(rows, today, roster.count ?? 0);
}

// ---------------------------------------------------------------------------
// Web Vitals
// ---------------------------------------------------------------------------

let lastPrunedAt = 0;
const VITALS_KEEP_DAYS = 90;

/** Store one page view's samples. Prunes samples older than 90 days at most once a day. */
export async function saveWebVitals(samples: readonly WebVitalSample[], now: Date): Promise<{ accepted: number }> {
  if (samples.length === 0) return { accepted: 0 };
  const supabase = getSupabaseServiceRoleClient();
  const { error } = await supabase.from("web_vitals").insert(
    samples.map((s) => ({ name: s.name, value: s.value, rating: s.rating ?? null, route: s.route })),
  );
  if (error) throw error;

  if (now.getTime() - lastPrunedAt > ONE_DAY_MS) {
    lastPrunedAt = now.getTime();
    const cutoff = new Date(now.getTime() - VITALS_KEEP_DAYS * ONE_DAY_MS).toISOString();
    const pruned = await supabase.from("web_vitals").delete().lt("created_at", cutoff);
    if (pruned.error) console.error("[vitals] prune failed", { message: pruned.error.message });
  }
  return { accepted: samples.length };
}

async function readWebVitals(now: Date): Promise<WebVitalP75[]> {
  const since = new Date(now.getTime() - VITALS_DAYS * ONE_DAY_MS).toISOString();
  const { data, error } = await getSupabaseServiceRoleClient().rpc("perf_web_vitals_p75", { p_since: since });
  if (error) throw error;
  return ((data ?? []) as { name: string; route: string | null; p75: number; samples: number }[]).map((r) => ({
    name: r.name,
    route: r.route,
    p75: Number(r.p75),
    samples: Number(r.samples),
  }));
}

// ---------------------------------------------------------------------------
// Slow queries
// ---------------------------------------------------------------------------

async function readSlowQueries(): Promise<SlowQuery[]> {
  const { data, error } = await getSupabaseServiceRoleClient().rpc("perf_slow_queries", { p_limit: 15 });
  if (error) throw error;
  return (
    (data ?? []) as { query: string; calls: number; total_ms: number; mean_ms: number; max_ms: number; rows: number }[]
  ).map((r) => ({
    query: r.query,
    calls: Number(r.calls),
    totalMs: Number(r.total_ms),
    meanMs: Number(r.mean_ms),
    maxMs: Number(r.max_ms),
    rows: Number(r.rows),
  }));
}

// ---------------------------------------------------------------------------
// Task success: mentee check-in forms (MCF)
// ---------------------------------------------------------------------------

/** MCF completion for the current campus week and the ones before it, newest first. Same counting as the weekly memo. */
async function readMcfCompletion(now: Date): Promise<McfWeek[]> {
  const current = dateToCampusWeek(now);
  if (current == null) return [];
  const weeks = Array.from({ length: MCF_WEEKS }, (_, i) => current - i).filter((w) => w >= 1);
  const teamLeaders = await fetchTeamLeaders();
  return Promise.all(
    weeks.map(async (weekNum) => {
      const rows = buildTeamLeaderFormStatsForWeek(teamLeaders, await getMcfFormLogsForWeekWithLate(weekNum), [], []);
      const required = rows.reduce((sum, r) => sum + countableFormRequired(r.mcfRequired), 0);
      const completed = rows.reduce((sum, r) => sum + Math.min(r.mcfCompleted, countableFormRequired(r.mcfRequired)), 0);
      return { weekNum, completed, required, rate: ratio(completed, required) };
    }),
  );
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : typeof err === "object" && err && "message" in err ? String(err.message) : String(err);

async function settle<T>(read: Promise<T>, empty: T): Promise<{ data: T; error: string | null }> {
  try {
    return { data: await read, error: null };
  } catch (err) {
    return { data: empty, error: errorMessage(err) };
  }
}

export async function getPerformanceReport(now: Date): Promise<PerformanceReport> {
  const [webVitals, slowQueries, usage, mcf] = await Promise.all([
    settle(readWebVitals(now), []),
    settle(readSlowQueries(), []),
    settle<UsageStats | null>(readUsage(now), null),
    settle(readMcfCompletion(now), []),
  ]);
  return {
    generatedAt: now.toISOString(),
    api: summarizeRequests(API_WINDOW_MINUTES, now.getTime()),
    webVitals: { data: { days: VITALS_DAYS, rows: webVitals.data }, error: webVitals.error },
    slowQueries,
    usage,
    mcf,
  };
}
