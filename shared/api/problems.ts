/**
 * @file api/problems.ts
 * @module shared/api
 *
 * The API's error catalog: every failure a client can act on is an RFC 9457
 * problem with a stable `type` URI. Clients branch on the class (its `type`)
 * and its typed extension fields, never on `detail`.
 *
 * Malformed requests (400) and bugs (500) use Effect's built-in
 * BadRequestProblem and InternalServerErrorProblem, rendered by the
 * ProblemDetails middleware that AtlasApi declares.
 */
import { Schema } from "effect";
import { HttpApiError } from "effect/http-api";

const problemType = <const Slug extends string>(slug: Slug) => `https://cssatlas.org/problems/${slug}` as const;

/** Missing, expired or invalid bearer token. */
export class Unauthenticated extends HttpApiError.Problem<Unauthenticated>()("Unauthenticated", {
  type: problemType("unauthenticated"),
  status: 401,
  title: "Sign in to use the API.",
}) {}

/** The caller's role, team or ownership does not allow this method. */
export class PermissionDenied extends HttpApiError.Problem<PermissionDenied>()(
  "PermissionDenied",
  { type: problemType("permission-denied"), status: 403, title: "You don't have permission to do this." },
  { fields: Schema.optionalKey(Schema.Array(Schema.String)) },
) {}

/** The request is well formed but a value in it is not acceptable. */
export class ValidationFailed extends HttpApiError.Problem<ValidationFailed>()(
  "ValidationFailed",
  { type: problemType("validation-failed"), status: 400, title: "A value in the request isn't valid." },
  { errors: Schema.Array(Schema.Struct({ path: Schema.Array(Schema.String), message: Schema.String })) },
) {}
