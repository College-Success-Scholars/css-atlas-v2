/**
 * @file page-switch-timer.ts
 * @module frontend/lib
 *
 * Measures a page switch inside the app (sidebar link, memo week change,
 * back/forward): from the moment the App Router starts the navigation until
 * the new URL is showing and no loading skeleton is left on screen. Core Web
 * Vitals only cover the first load of a tab, so without this a slow switch
 * between dashboard pages is invisible.
 *
 * Reported as the NAV sample, value in ms, route = destination pattern.
 * Started from instrumentation-client.ts (onRouterTransitionStart).
 */
import type { WebVitalSample } from "@css-atlas/shared/contracts/metrics";
import { webVitalsRoute } from "@/lib/web-vitals-route";
import { queueSample } from "@/lib/web-vitals-queue";

/** A switch still loading after this long is recorded at this value. */
export const PAGE_SWITCH_TIMEOUT_MS = 30_000;
/** What "still loading" looks like on screen: the shared Skeleton component. */
const LOADING_SELECTOR = '[data-slot="skeleton"]';

type Pending = { id: number; from: string; route: string; startedAt: number };

/** A `from` no real URL equals, so the "left the starting page" test passes at once. */
const ALREADY_LEFT = "";

let pending: Pending | null = null;
let nextId = 0;
let watchingVisibility = false;

/**
 * A hidden tab does not paint, so its time says nothing about loading. Browsers
 * also pause requestAnimationFrame there, so the frame loop cannot see the tab
 * was hidden; drop the pending switch the moment it is.
 */
function dropPendingWhenHidden(): void {
  if (watchingVisibility) return;
  watchingVisibility = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") pending = null;
  });
}

const hrefOf = (url: URL | Location) => url.pathname + url.search;

/**
 * Settled = the router has committed (the URL left the page we started on: the
 * target, or a redirect elsewhere) and nothing on screen is a loading skeleton.
 */
export function isSettled(state: { href: string; from: string; loading: boolean }): boolean {
  return state.href !== state.from && !state.loading;
}

export function rateSwitch(ms: number): NonNullable<WebVitalSample["rating"]> {
  if (ms <= 1000) return "good";
  return ms <= 2500 ? "needs-improvement" : "poor";
}

export function startPageSwitch(url: string, navigationType: string, startedAt: number): void {
  dropPendingWhenHidden();
  const target = new URL(url, location.href);
  // On back/forward the browser has already moved `location` to the target,
  // so there is no "old URL" to wait to leave: only the skeletons matter.
  const from = navigationType === "traverse" ? ALREADY_LEFT : hrefOf(location);
  // Clicking the link for the page already open is not a switch; timing it would log a near-zero sample.
  if (hrefOf(target) === from) {
    pending = null;
    return;
  }
  const id = ++nextId;
  pending = { id, from, route: webVitalsRoute(target.pathname), startedAt };

  const check = () => {
    // A newer navigation replaced this one, or the tab was hidden; only the latest visible switch is timed.
    if (pending?.id !== id) return;
    const elapsed = performance.now() - pending.startedAt;
    const settled = isSettled({
      href: hrefOf(location),
      from: pending.from,
      loading: document.querySelector(LOADING_SELECTOR) !== null,
    });
    if (settled || elapsed >= PAGE_SWITCH_TIMEOUT_MS) {
      const value = Math.round(Math.min(elapsed, PAGE_SWITCH_TIMEOUT_MS));
      queueSample({ name: "NAV", value, rating: rateSwitch(value), route: pending.route });
      pending = null;
      return;
    }
    requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}
