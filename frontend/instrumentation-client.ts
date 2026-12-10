/**
 * @file instrumentation-client.ts
 * @module frontend
 *
 * Runs in the browser before hydration (Next.js file convention). Times every
 * App Router navigation for the page-switch (NAV) metric; see
 * lib/page-switch-timer.ts.
 */
import { startPageSwitch } from "@/lib/page-switch-timer";

export function onRouterTransitionStart(url: string, navigationType: "push" | "replace" | "traverse"): void {
  startPageSwitch(url, navigationType, performance.now());
}
