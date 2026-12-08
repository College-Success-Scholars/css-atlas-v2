"use client";

/**
 * @file web-vitals-reporter.tsx
 * @module frontend/components/metrics
 *
 * Collects Core Web Vitals from real visits (Next.js useReportWebVitals) and
 * sends them to the same-origin /api/vitals route, which forwards them to the
 * backend. Samples are batched and sent with navigator.sendBeacon when the
 * page is hidden, so CLS and INP (which finalize late) are not lost.
 *
 * Only the metric name, value, rating and route pattern are sent. No user id,
 * no query string, no page content.
 */
import { useReportWebVitals } from "next/web-vitals";
import { WEB_VITAL_NAMES, type WebVitalSample } from "@css-atlas/shared/contracts/metrics";
import { webVitalsRoute } from "@/lib/web-vitals-route";
import { usePageHide } from "@/hooks/use-page-hide";

const ENDPOINT = "/api/vitals";
const MAX_BATCH = 20;
const TRACKED = new Set<string>(WEB_VITAL_NAMES);

let queue: WebVitalSample[] = [];

function flush() {
  if (queue.length === 0) return;
  const body = JSON.stringify({ samples: queue.slice(0, MAX_BATCH) });
  queue = queue.slice(MAX_BATCH);
  // Best effort: if the browser refuses the beacon, these samples are dropped.
  navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }));
}

// A stable function reference, so Next does not report the same metric twice.
const handleMetric: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  if (!TRACKED.has(metric.name)) return;
  queue.push({
    name: metric.name as WebVitalSample["name"],
    value: metric.value,
    rating: metric.rating ?? null,
    route: webVitalsRoute(window.location.pathname),
  });
  if (queue.length >= MAX_BATCH) flush();
};

export function WebVitalsReporter() {
  useReportWebVitals(handleMetric);
  usePageHide(flush);
  return null;
}
