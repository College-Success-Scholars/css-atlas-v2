/**
 * @file contracts/metrics.ts
 * @module shared/contracts
 *
 * Contract for performance measurement: the frontend reports Core Web Vitals,
 * and developers read one report that puts API health (RED), Web Vitals at
 * p75, the slowest database statements and usage (HEART) next to their SLO
 * targets. The plan behind each number is in
 * docs-legacy/dev/performance-measurement.md.
 */
import { endpoint, Schema, type ContractSchema } from "../contract.js";

// ---------------------------------------------------------------------------
// SLO targets. One place, so the report and the docs cannot disagree.
// ---------------------------------------------------------------------------

export const SLO = {
  /** Share of API requests that must not end in a 5xx. */
  apiAvailability: 0.995,
  /** p95 API latency in ms, file downloads (PDF exports) excluded. */
  apiP95Ms: 500,
  /**
   * p75 targets for browser samples. LCP, INP, CLS, FCP, TTFB are web.dev's "good"
   * thresholds (ms; CLS unitless). NAV is ours: a page switch inside the app, from
   * click to content with no loading skeleton, held to 1 s.
   */
  webVitalsP75: { LCP: 2500, INP: 200, CLS: 0.1, FCP: 1800, TTFB: 800, NAV: 1000 },
  /** Share of owed mentee check-in forms (MCF) submitted in a campus week. */
  mcfCompletion: 0.9,
} as const;

/** Core Web Vitals, plus NAV: an in-app page switch (frontend/lib/page-switch-timer.ts). */
export const WEB_VITAL_NAMES = ["LCP", "INP", "CLS", "FCP", "TTFB", "NAV"] as const;
export const webVitalName = Schema.Literals(WEB_VITAL_NAMES);
export type WebVitalName = typeof webVitalName.Type;

// ---------------------------------------------------------------------------
// Reporting Web Vitals
// ---------------------------------------------------------------------------

export const webVitalSample = Schema.Struct({
  name: webVitalName,
  value: Schema.Number.check(
    Schema.isGreaterThanOrEqualTo(0, { message: "must be 0 or more" }),
    Schema.isLessThanOrEqualTo(600_000, { message: "must be 600000 or less" }),
  ),
  rating: Schema.optional(Schema.NullOr(Schema.Literals(["good", "needs-improvement", "poor"]))),
  /** Route pattern with ids replaced, e.g. /dashboard/mentee/:id. */
  route: Schema.String.check(
    Schema.isMinLength(1, { message: "must not be empty" }),
    Schema.isMaxLength(200, { message: "must be 200 characters or fewer" }),
  ),
});
export type WebVitalSample = typeof webVitalSample.Type;

/** Store a batch of Web Vitals samples from one page view. Anonymous: no user id is kept. */
export const reportWebVitals = endpoint({
  method: "POST",
  path: "/api/metrics/web-vitals",
  access: "authenticated",
  body: Schema.Struct({
    samples: Schema.Array(webVitalSample).check(Schema.isMaxLength(20, { message: "can send at most 20 samples" })),
  }),
  output: Schema.Struct({ accepted: Schema.Number }),
});

// ---------------------------------------------------------------------------
// Performance report (developers)
// ---------------------------------------------------------------------------

/** RED for one route: Rate, Errors, Duration percentiles over the window. */
export const routeStats = Schema.Struct({
  method: Schema.String,
  /** Express route pattern, or "(unmatched)" for 404s. */
  route: Schema.String,
  count: Schema.Number,
  perMinute: Schema.Number,
  errors5xx: Schema.Number,
  errorRate: Schema.Number,
  p50Ms: Schema.Number,
  p95Ms: Schema.Number,
  p99Ms: Schema.Number,
  /** True for file downloads, which are held to a different latency target. */
  isDownload: Schema.Boolean,
});
export type RouteStats = typeof routeStats.Type;

const apiSection = Schema.Struct({
  /** ISO instant the backend process started; counts reset on every deploy. */
  since: Schema.String,
  windowMinutes: Schema.Number,
  /** All routes together, downloads excluded from the latency percentiles. */
  total: Schema.Struct({
    count: Schema.Number,
    errors5xx: Schema.Number,
    availability: Schema.NullOr(Schema.Number),
    p95Ms: Schema.NullOr(Schema.Number),
  }),
  routes: Schema.Array(routeStats),
});

export const webVitalP75 = Schema.Struct({
  name: Schema.String,
  /** Null for the row that covers every route. */
  route: Schema.NullOr(Schema.String),
  p75: Schema.Number,
  samples: Schema.Number,
});
export type WebVitalP75 = typeof webVitalP75.Type;

export const slowQuery = Schema.Struct({
  query: Schema.String,
  calls: Schema.Number,
  totalMs: Schema.Number,
  meanMs: Schema.Number,
  maxMs: Schema.Number,
  rows: Schema.Number,
});
export type SlowQuery = typeof slowQuery.Type;

export const usageStats = Schema.Struct({
  /** Distinct signed-in users on the latest day, and over the last 7 and 28 days. */
  dau: Schema.Number,
  wau: Schema.Number,
  mau: Schema.Number,
  /** Enrolled roster size, the adoption denominator. */
  roster: Schema.Number,
  /** WAU / roster. */
  adoption: Schema.NullOr(Schema.Number),
  /** DAU / MAU. */
  stickiness: Schema.NullOr(Schema.Number),
  /** Share of last week's active users who came back this week. */
  weeklyRetention: Schema.NullOr(Schema.Number),
});
export type UsageStats = typeof usageStats.Type;

export const mcfWeek = Schema.Struct({
  weekNum: Schema.Number,
  completed: Schema.Number,
  required: Schema.Number,
  rate: Schema.NullOr(Schema.Number),
});
export type McfWeek = typeof mcfWeek.Type;

/** A section that reads the database carries its own error, so one failure does not hide the rest. */
const section = <S extends ContractSchema>(data: S) => Schema.Struct({ data, error: Schema.NullOr(Schema.String) });

export const performanceReport = Schema.Struct({
  generatedAt: Schema.String,
  api: apiSection,
  webVitals: section(Schema.Struct({ days: Schema.Number, rows: Schema.Array(webVitalP75) })),
  slowQueries: section(Schema.Array(slowQuery)),
  usage: section(Schema.NullOr(usageStats)),
  mcf: section(Schema.Array(mcfWeek)),
});
export type PerformanceReport = typeof performanceReport.Type;

/** RED per route, Web Vitals p75, slow queries and HEART usage, with SLO targets in `SLO`. */
export const getPerformanceReport = endpoint({
  method: "GET",
  path: "/api/dev/performance",
  access: "developer",
  output: performanceReport,
});
