/**
 * @file request-metrics.ts
 * @module backend/utils
 *
 * In-memory RED metrics (Rate, Errors, Duration) per Express route.
 * The request logger records every finished request here; the performance
 * report summarizes a time window. Counts live in this process only, so they
 * reset on deploy. That is enough to watch a release; long-term history is
 * Railway's job (see docs-legacy/dev/performance-measurement.md).
 *
 * Fixed formulas, no averages:
 *   rate       = requests in window / window minutes
 *   error rate = 5xx responses / requests
 *   duration   = nearest-rank percentile (p50, p95, p99) of response time
 */

type Sample = { at: number; ms: number; status: number };

/** Samples kept per route. Older samples drop off first. */
const MAX_SAMPLES_PER_ROUTE = 5000;

/** Epoch ms of the first request this process recorded. */
let firstRecordedAt: number | null = null;
const samplesByKey = new Map<string, Sample[]>();

/** Paths that return files (PDF exports). They get their own latency target. */
const DOWNLOAD_ROUTE = /\/pdf$/;

const keyOf = (method: string, route: string) => `${method} ${route}`;

/** Record one finished request. `route` is the Express pattern, never the raw URL. */
export function recordRequest(method: string, route: string, status: number, ms: number, at: number): void {
  firstRecordedAt ??= at;
  const key = keyOf(method, route);
  let samples = samplesByKey.get(key);
  if (!samples) {
    samples = [];
    samplesByKey.set(key, samples);
  }
  samples.push({ at, ms, status });
  if (samples.length > MAX_SAMPLES_PER_ROUTE) samples.splice(0, samples.length - MAX_SAMPLES_PER_ROUTE);
}

/** Nearest-rank percentile of an ascending list: the smallest value with at least p of the list at or below it. */
export function percentile(sortedAsc: readonly number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  const rank = Math.max(1, Math.ceil(p * sortedAsc.length));
  return sortedAsc[Math.min(rank, sortedAsc.length) - 1]!;
}

export type RouteSummary = {
  method: string;
  route: string;
  count: number;
  perMinute: number;
  errors5xx: number;
  errorRate: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  isDownload: boolean;
};

export type RequestMetricsSummary = {
  since: string;
  windowMinutes: number;
  total: { count: number; errors5xx: number; availability: number | null; p95Ms: number | null };
  routes: RouteSummary[];
};

/** RED per route over the last `windowMinutes`, busiest route first. */
export function summarizeRequests(windowMinutes: number, now: number): RequestMetricsSummary {
  const cutoff = now - windowMinutes * 60_000;
  const routes: RouteSummary[] = [];
  const pageDurations: number[] = [];
  let count = 0;
  let errors5xx = 0;

  for (const [key, samples] of samplesByKey) {
    const recent = samples.filter((s) => s.at >= cutoff);
    if (recent.length === 0) continue;
    const [method, route] = [key.slice(0, key.indexOf(" ")), key.slice(key.indexOf(" ") + 1)];
    const durations = recent.map((s) => s.ms).sort((a, b) => a - b);
    const errors = recent.filter((s) => s.status >= 500).length;
    const isDownload = DOWNLOAD_ROUTE.test(route);
    routes.push({
      method,
      route,
      count: recent.length,
      perMinute: recent.length / windowMinutes,
      errors5xx: errors,
      errorRate: errors / recent.length,
      p50Ms: percentile(durations, 0.5),
      p95Ms: percentile(durations, 0.95),
      p99Ms: percentile(durations, 0.99),
      isDownload,
    });
    count += recent.length;
    errors5xx += errors;
    if (!isDownload) pageDurations.push(...durations);
  }

  pageDurations.sort((a, b) => a - b);
  routes.sort((a, b) => b.count - a.count);
  return {
    since: new Date(firstRecordedAt ?? now).toISOString(),
    windowMinutes,
    total: {
      count,
      errors5xx,
      availability: count > 0 ? 1 - errors5xx / count : null,
      p95Ms: pageDurations.length > 0 ? percentile(pageDurations, 0.95) : null,
    },
    routes,
  };
}

/** Test hook: forget every sample. */
export function resetRequestMetrics(): void {
  samplesByKey.clear();
  firstRecordedAt = null;
}
