/**
 * @file api/policy.ts
 * @module shared/api
 *
 * Who may call each AtlasApi method. One row per endpoint, keyed
 * `<group>.<endpoint>`; the type makes a missing row a compile error, and the
 * Authentication middleware rejects any method without a row at runtime, so
 * the API denies by default. The frontend can import this to hide controls;
 * the API still enforces it.
 *
 * Roles form a hierarchy: SCHOLAR < TEAM_LEADER < ADMIN. A row names the
 * lowest role allowed.
 */
import type { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import type { AtlasApi } from "./atlas.js";

export type Role = "SCHOLAR" | "TEAM_LEADER" | "ADMIN";

const RANK: Record<Role, number> = { SCHOLAR: 0, TEAM_LEADER: 1, ADMIN: 2 };

type Groups<Api> = Api extends HttpApi.HttpApi<string, infer G> ? G : never;
type MethodsOf<G> = G extends HttpApiGroup.Constraint
  ? `${G["identifier"]}.${HttpApiEndpoint.Identifier<HttpApiGroup.Endpoints<G>>}`
  : never;
export type Method = MethodsOf<Groups<typeof AtlasApi>>;

export const policy: Record<Method, Role> = {
  "events.list": "SCHOLAR",
};

/**
 * The caller's role from their profile's `app_role`. Any signed-in member
 * without a staff role is a SCHOLAR; developers are ADMIN.
 */
export function roleOf(appRole: string | null | undefined): Role {
  if (appRole === "developer") return "ADMIN";
  if (appRole === "team_leader") return "TEAM_LEADER";
  return "SCHOLAR";
}

/** Whether `role` may call `method`. A method with no row allows no one. */
export function isAllowed(method: string, role: Role): boolean {
  const minimum = (policy as Record<string, Role | undefined>)[method];
  return minimum !== undefined && RANK[role] >= RANK[minimum];
}
