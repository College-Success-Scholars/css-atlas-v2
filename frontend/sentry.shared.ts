/**
 * @file sentry.shared.ts
 * @module frontend
 *
 * Settings shared by every Sentry.init in the frontend (browser and server).
 *
 * The DSN only says where to send events; it is public by design, so it lives
 * here rather than in a build argument.
 *
 * Atlas holds student data, so Sentry gets timings, route patterns, status
 * codes and stack traces only: no user details, cookies, headers, bodies,
 * query strings, database rows or local variables. Session Replay is not
 * enabled, because it would record screens full of student records.
 * `satisfies ExhaustiveDataCollection` fails the build when an SDK update adds
 * a new kind of data, so someone decides on it before it is sent.
 */
import type { ExhaustiveDataCollection } from "@sentry/nextjs";

export const SENTRY_DSN =
  "https://0e0d425db9cfbc845ccc6c3cec2952a7@o4512578218295296.ingest.us.sentry.io/4512578232647680";

export const SENTRY_DATA_COLLECTION = {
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
} satisfies ExhaustiveDataCollection;

/** Every page load, page switch and request is traced: ~50 users is a small volume. */
export const SENTRY_TRACES_SAMPLE_RATE = 1.0;
