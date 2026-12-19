/**
 * @file current-caller.ts
 * @module backend/context
 *
 * Who is making the current request, available to any Effect as a service.
 * Declared in @css-atlas/shared/api/current-caller because AtlasApi's
 * Authentication middleware provides it; http/endpoint.ts provides it for
 * legacy contract endpoints. Tests provide it with
 * `Effect.provideService(CurrentCaller, caller)`.
 *
 * Read it with `const { actorId, asOf } = yield* CurrentCaller`. A function
 * that does so carries `CurrentCaller` in its type, so its dependence on the
 * request is visible without reading the body.
 */
export { CurrentCaller, type Caller } from "@css-atlas/shared/api/current-caller";
