/**
 * @file instrumentation.ts
 * @module frontend
 *
 * Next.js server instrumentation hook. Starts Sentry on the Node.js server and
 * reports errors from Server Components, route handlers and the proxy.
 */
import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
