/**
 * @file sentry.server.config.ts
 * @module frontend
 *
 * Sentry for the Next.js server: server-rendered pages, route handlers and
 * the backend calls they make. Loaded by instrumentation.ts.
 */
import * as Sentry from "@sentry/nextjs";
import { SENTRY_DATA_COLLECTION, SENTRY_DSN, SENTRY_TRACES_SAMPLE_RATE } from "./sentry.shared";

/** Railway names the environment; outside Railway it is a local run. */
function sentryEnvironment(railwayEnvironment: string | undefined): string {
  if (railwayEnvironment === undefined) return "development";
  return railwayEnvironment === "production" ? "production" : "staging";
}

Sentry.init({
  dsn: SENTRY_DSN,
  enabled: process.env.NODE_ENV === "production",
  environment: sentryEnvironment(process.env.RAILWAY_ENVIRONMENT_NAME),
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  dataCollection: SENTRY_DATA_COLLECTION,
  // Answers the browser SDK's tunnel requests (tunnel: true in instrumentation-client.ts).
  integrations: [Sentry.serveTunnelIntegration()],
});
