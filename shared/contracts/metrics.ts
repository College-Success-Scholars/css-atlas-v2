/**
 * @file contracts/metrics.ts
 * @module shared/contracts
 *
 * Contract for the developer performance report: the slowest database
 * statements and usage (HEART). Page speed, API latency and errors are in
 * Sentry; the plan behind each number is in
 * docs-legacy/dev/performance-measurement.md.
 */
import { endpoint, Schema, type ContractSchema } from "../contract.js";

/** Targets for the numbers this report owns. Latency and error SLOs live in Sentry. */
export const SLO = {
  /** Share of owed mentee check-in forms (MCF) submitted in a campus week. */
  mcfCompletion: 0.9,
} as const;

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
  slowQueries: section(Schema.Array(slowQuery)),
  usage: section(Schema.NullOr(usageStats)),
  mcf: section(Schema.Array(mcfWeek)),
});
export type PerformanceReport = typeof performanceReport.Type;

/** Slow queries and HEART usage, with the MCF target in `SLO`. */
export const getPerformanceReport = endpoint({
  method: "GET",
  path: "/api/dev/performance",
  access: "developer",
  output: performanceReport,
});
