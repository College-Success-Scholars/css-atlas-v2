/**
 * @file api/current-caller.ts
 * @module shared/api
 *
 * Who is making the current request, available to any Effect as a service.
 * The backend's Authentication middleware provides it for every request;
 * tests provide it with `Effect.provideService(CurrentCaller, caller)`.
 *
 * Declared here, not in the backend, because AtlasApi's Authentication
 * middleware names it as the service it provides.
 */
import { Context } from "effect";

/** The signed-in user's profile merged with their roster row. */
export type CallerProfile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  program_role: string | null;
  app_role?: string | null;
  teams: string[] | null;
  emails: string[] | null;
  /** Matches Postgres `text`. */
  student_id: string | null;
  [key: string]: unknown;
};

export interface Caller {
  readonly userId: string;
  /** The signed-in user's auth email (Supabase Auth), which may differ from any profile email. */
  readonly email: string | null;
  /** Who to record as having made a change: the effective profile's Scholar ID, else the auth user id. */
  readonly actorId: string | null;
  /** Effective profile (a developer's test persona when acting as one). */
  readonly profile: CallerProfile | null;
  /** The signed-in user's own profile; never a test persona. */
  readonly realProfile: CallerProfile | null;
  /** The test persona a developer is acting as, or null. When set, `profile` is that persona. */
  readonly activeTestProfileId: string | null;
  readonly isActingAsTestProfile: boolean;
  /** The request time, read once at the edge. Services never read the clock. */
  readonly asOf: Date;
}

export class CurrentCaller extends Context.Service<CurrentCaller, Caller>()("CurrentCaller") {}
