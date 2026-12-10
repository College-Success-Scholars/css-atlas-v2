/**
 * @file web-vitals-queue.ts
 * @module frontend/lib
 *
 * Browser-side batch of Web Vitals and page-switch samples. Samples are sent
 * to the same-origin /api/vitals route with navigator.sendBeacon when 20 are
 * queued or the page is hidden (see components/metrics/web-vitals-reporter.tsx).
 */
import type { WebVitalSample } from "@css-atlas/shared/contracts/metrics";

const ENDPOINT = "/api/vitals";
const MAX_BATCH = 20;

let queue: WebVitalSample[] = [];

export function flushSamples(): void {
  if (queue.length === 0) return;
  const body = JSON.stringify({ samples: queue.slice(0, MAX_BATCH) });
  queue = queue.slice(MAX_BATCH);
  // Best effort: if the browser refuses the beacon, these samples are dropped.
  navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }));
}

export function queueSample(sample: WebVitalSample): void {
  queue.push(sample);
  if (queue.length >= MAX_BATCH) flushSamples();
}
