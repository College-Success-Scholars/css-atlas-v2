/**
 * @file instrumentation-client.ts
 * @module frontend
 *
 * Runs in the browser before hydration (Next.js file convention). Starts
 * Sentry, which measures page loads (Web Vitals), every in-app page switch
 * (sidebar links, memo weeks, back/forward) and browser errors.
 */
import * as Sentry from "@sentry/nextjs";
import { SENTRY_DATA_COLLECTION, SENTRY_DSN, SENTRY_TRACES_SAMPLE_RATE } from "./sentry.shared";

Sentry.init({
  dsn: SENTRY_DSN,
  enabled: process.env.NODE_ENV === "production",
  environment: location.hostname === "cssatlas.org" ? "production" : "staging",
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  dataCollection: SENTRY_DATA_COLLECTION,
  // Send through our own server (serveTunnelIntegration in sentry.server.config.ts),
  // so ad blockers and networks that block sentry.io don't drop events.
  tunnel: true,
});

/** Times App Router navigations (page switches) as Sentry navigation spans. */
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
