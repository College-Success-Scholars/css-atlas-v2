/**
 * @file instrument.ts
 * @module backend
 *
 * Starts Sentry before anything else loads, so it can instrument Express,
 * http and fetch (Supabase calls). Loaded with `node --import` (see the
 * `start` script and Dockerfile.backend). The SDK reads SENTRY_DSN and
 * SENTRY_ENVIRONMENT itself; with no SENTRY_DSN (local dev, tests) it sends
 * nothing.
 *
 * Every request is traced: at ~50 users the volume is small, and sampling
 * would hide the slow tail the SLOs are about.
 *
 * Atlas holds student data, so Sentry gets timings, route patterns, status
 * codes and stack traces only: no user details, cookies, headers, bodies,
 * query strings, database rows or local variables. `satisfies
 * ExhaustiveDataCollection` fails the build when an SDK update adds a new
 * kind of data, so someone decides on it before it is sent.
 */
import * as Sentry from "@sentry/node";
import type { ExhaustiveDataCollection } from "@sentry/node";

Sentry.init({
  tracesSampleRate: 1.0,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    stackFrameVariables: false,
    frameContextLines: 5,
  } satisfies ExhaustiveDataCollection,
});
