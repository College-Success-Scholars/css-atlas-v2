/**
 * @file api/authentication.ts
 * @module shared/api
 *
 * The bearer-token middleware every AtlasApi endpoint runs behind. It
 * authenticates the Supabase JWT, provides CurrentCaller, and enforces the
 * policy table (api/policy.ts). The backend implements it.
 */
import { HttpApiMiddleware, HttpApiSecurity } from "effect/http-api";
import { CurrentCaller } from "./current-caller.js";
import { PermissionDenied, Unauthenticated } from "./problems.js";

export class Authentication extends HttpApiMiddleware.Service<Authentication, { provides: CurrentCaller }>()(
  "Authentication",
  { error: [Unauthenticated, PermissionDenied], security: { bearer: HttpApiSecurity.bearer } },
) {}
