/**
 * @file authentication.ts
 * @module backend/http
 *
 * The AtlasApi Authentication middleware (@css-atlas/shared/api/authentication):
 * verifies the bearer token, provides CurrentCaller, and enforces the policy
 * table. A method with no policy row is denied.
 */
import { Effect, Layer, Redacted } from "effect";
import { HttpServerRequest } from "effect/http";
import { Authentication } from "@css-atlas/shared/api/authentication";
import { CurrentCaller, type Caller } from "@css-atlas/shared/api/current-caller";
import { isAllowed, roleOf } from "@css-atlas/shared/api/policy";
import { PermissionDenied, Unauthenticated } from "@css-atlas/shared/api/problems";
import { authenticateToken, type Authenticated } from "../middleware/auth.middleware.js";

function callerFrom(auth: Authenticated, asOf: Date): Caller {
  const studentId = auth.profile?.student_id;
  return {
    userId: auth.authUser.id,
    email: auth.authUser.email ?? null,
    actorId: studentId != null ? String(studentId) : auth.authUser.id,
    profile: auth.profile,
    realProfile: auth.realProfile,
    activeTestProfileId: auth.activeTestProfileId,
    isActingAsTestProfile: auth.isActingAsTestProfile,
    asOf,
  };
}

export const AuthenticationLive = Layer.succeed(Authentication, {
  bearer: (httpEffect, { credential, endpoint, group }) =>
    Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      const auth = yield* Effect.promise(() => authenticateToken(Redacted.value(credential), request.headers));
      if (!auth) return yield* new Unauthenticated({});

      const method = `${group.identifier}.${endpoint.identifier}`;
      if (!isAllowed(method, roleOf(auth.profile?.app_role))) {
        return yield* new PermissionDenied({ detail: `Your role can't call ${method}.` });
      }
      if (auth.isActingAsTestProfile && request.method !== "GET") {
        return yield* new PermissionDenied({
          detail: "Read-only while acting as a test profile. Switch to My profile to make changes.",
        });
      }
      return yield* Effect.provideService(httpEffect, CurrentCaller, callerFrom(auth, new Date()));
    }),
});
