"use client";

/**
 * @file web-vitals-reporter.tsx
 * @module frontend/components/metrics
 *
 * Collects Core Web Vitals from real visits (Next.js useReportWebVitals) and
 * queues them (lib/web-vitals-queue.ts) for the same-origin /api/vitals route,
 * which forwards them to the backend. The queue is flushed when the page is
 * hidden, so CLS and INP (which finalize late) are not lost. Page-switch
 * samples (NAV) come from instrumentation-client.ts and share the queue.
 *
 * Only the metric name, value, rating and route pattern are sent. No user id,
 * no query string, no page content.
 */
import { Suspense } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { WEB_VITAL_NAMES, type WebVitalSample } from "@css-atlas/shared/contracts/metrics";
import { webVitalsRoute } from "@/lib/web-vitals-route";
import { usePageHide } from "@/hooks/use-page-hide";
import { useRouteCommits } from "@/hooks/use-route-commits";
import { flushSamples, queueSample } from "@/lib/web-vitals-queue";

const TRACKED = new Set<string>(WEB_VITAL_NAMES);

/** The page a metric belongs to. A load's LCP can finish after the user has already moved on, so prefer the URL web-vitals recorded. */
function metricPathname(metric: object): string {
  const url = "navigationURL" in metric && typeof metric.navigationURL === "string" ? metric.navigationURL : location.href;
  return new URL(url, location.href).pathname;
}

// A stable function reference, so Next does not report the same metric twice.
const handleMetric: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  if (!TRACKED.has(metric.name)) return;
  // Next asks for soft-navigation metrics too, but only some browsers send them.
  // In-app switches are timed in every browser by NAV (lib/page-switch-timer.ts),
  // so Web Vitals stay what Google measures: a tab's first load.
  if (String(metric.navigationType) === "soft-navigation") return;
  queueSample({
    name: metric.name as WebVitalSample["name"],
    value: metric.value,
    rating: metric.rating ?? null,
    route: webVitalsRoute(metricPathname(metric)),
  });
};

function RouteCommits() {
  useRouteCommits();
  return null;
}

export function WebVitalsReporter() {
  useReportWebVitals(handleMetric);
  usePageHide(flushSamples);
  // useSearchParams needs a Suspense boundary so static pages still prerender.
  return (
    <Suspense fallback={null}>
      <RouteCommits />
    </Suspense>
  );
}
