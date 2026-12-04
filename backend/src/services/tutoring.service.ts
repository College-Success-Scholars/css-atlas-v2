/**
 * @file tutoring.service.ts
 * @module backend/services
 *
 * Tutoring: match paid tutors to scholars by course and time, run recurring
 * weekly group sessions held in MMH. Contract:
 * @css-atlas/shared/contracts/tutoring. Table notes live in the
 * 20261205120000_tutoring migration.
 *
 * The tables have no client RLS policies, so this service reads and writes
 * with the service-role client and decides access itself. Who the caller is
 * is resolved once into a `TutoringRole`; every operation starts from it.
 *
 * ## Responsibilities
 * - Resolve the caller as manager, viewer, tutor or scholar
 * - Build the coordinator overview (matches, coverage, sessions, tutors)
 * - Let a tutor or scholar read and replace their own courses and availability
 * - Add tutors, create and archive sessions, add and remove expected scholars
 *
 * ## What does NOT belong here
 * - Matching rules (tutoring-matching.ts)
 * - Tutor report logs (the Google Form intake, a separate feature)
 */
import { Effect } from "effect";
import type {
  MyTutoring,
  MySession,
  MyTutoringInput,
  SessionInput,
  SessionSummary,
  TimeBlock,
  Tutor,
  TutorInput,
  TutorInvite,
  TutorProfileInput,
  TutoringOverview,
  TutoringSemester,
} from "@css-atlas/shared/contracts/tutoring";
import { CurrentCaller } from "../context/current-caller.js";
import { getTypedServiceRoleClient, type AppSupabaseClient } from "../supabase/client.js";
import type { Database } from "../supabase/database.types.js";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../utils/domain-error.js";
import { buildCoverage, buildMatches, type MatchScholar, type MatchTutor } from "./tutoring-matching.js";
import { clock } from "./tutoring-time.js";

type Tables = Database["public"]["Tables"];
type TutorRow = Tables["tutors"]["Row"];
type SessionRow = Tables["tutoring_sessions"]["Row"];
type AvailabilityRow = Tables["tutoring_availability"]["Row"];

// ---------------------------------------------------------------------------
// Caller
// ---------------------------------------------------------------------------

/** Who the caller is, decided once from their profile. */
export type TutoringRole =
  | { readonly kind: "manager" }
  | { readonly kind: "viewer" }
  | { readonly kind: "tutor"; readonly tutorId: string }
  | { readonly kind: "scholar"; readonly uid: string };

type Participant = Extract<TutoringRole, { kind: "tutor" | "scholar" }>;

// ---------------------------------------------------------------------------
// Database helpers: errors are defects, an absent row is an empty result
// ---------------------------------------------------------------------------

const rows = <R>(run: (db: AppSupabaseClient) => PromiseLike<{ data: R[] | null; error: unknown }>) =>
  Effect.gen(function* () {
    const { data, error } = yield* Effect.promise(async () => run(getTypedServiceRoleClient()));
    if (error) return yield* Effect.die(error);
    return data ?? [];
  });

const write = (run: (db: AppSupabaseClient) => PromiseLike<{ error: unknown }>) =>
  Effect.gen(function* () {
    const { error } = yield* Effect.promise(async () => run(getTypedServiceRoleClient()));
    if (error) return yield* Effect.die(error);
  });

const first = <R>(items: readonly R[]): R | null => items[0] ?? null;

const fullName = (row: { first_name: string | null; last_name: string | null }, fallback = "") =>
  `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || fallback;

const tutorName = (row: Pick<TutorRow, "first_name" | "last_name">) => `${row.first_name} ${row.last_name}`;

const toTutor = (row: TutorRow, signedUp: boolean): Tutor => ({
  id: row.id,
  first_name: row.first_name,
  last_name: row.last_name,
  email: row.email,
  courses: row.courses,
  active: row.active,
  signed_up: signedUp,
});

const toBlock = (row: Pick<AvailabilityRow, "weekday" | "start_time" | "end_time">): TimeBlock => ({
  weekday: row.weekday,
  start_time: clock(row.start_time),
  end_time: clock(row.end_time),
});

// ---------------------------------------------------------------------------
// Role and semester
// ---------------------------------------------------------------------------

/** An active tutor whose email is one of the profile's emails, else a scholar with a Scholar ID. */
const resolveParticipant = (
  profile: { emails?: string[] | null; student_id?: string | null } | null,
): Effect.Effect<Participant | null> =>
  Effect.gen(function* () {
    const emails = (profile?.emails ?? []).map((email) => email.trim().toLowerCase());
    const tutor = emails.length
      ? first(yield* rows<TutorRow>((db) => db.from("tutors").select("*").in("email", emails).eq("active", true)))
      : null;
    if (tutor) return { kind: "tutor", tutorId: tutor.id } as const;
    return profile?.student_id ? ({ kind: "scholar", uid: profile.student_id } as const) : null;
  });

const resolveRole = (): Effect.Effect<TutoringRole, ForbiddenError, CurrentCaller> =>
  Effect.gen(function* () {
    const { profile } = yield* CurrentCaller;
    if (profile?.app_role === "developer") return { kind: "manager" } as const;
    if (profile?.app_role === "team_leader") return { kind: "viewer" } as const;
    const participant = yield* resolveParticipant(profile);
    if (!participant) return yield* new ForbiddenError({ reason: "Tutoring is for tutors and scholars" });
    return participant;
  });

/** Tutors and scholars have their own courses and availability. A manager who is neither has none. */
const resolveMyself = (): Effect.Effect<Participant, ForbiddenError, CurrentCaller> =>
  Effect.gen(function* () {
    const { profile } = yield* CurrentCaller;
    const participant = yield* resolveParticipant(profile);
    if (!participant) return yield* new ForbiddenError({ reason: "You are not a tutor or a scholar with a Scholar ID" });
    return participant;
  });

const requireManager = (role: TutoringRole): Effect.Effect<void, ForbiddenError> =>
  role.kind === "manager" ? Effect.void : Effect.fail(new ForbiddenError({ reason: "Only the program coordinator can do this" }));

const activeSemester = Effect.gen(function* () {
  const semester = first(
    yield* rows<TutoringSemester>((db) =>
      db.from("semesters").select("id, name, start_date, end_date").eq("is_active", true),
    ),
  );
  if (!semester) return yield* new NotFoundError({ resource: "Active semester" });
  return semester;
});

// ---------------------------------------------------------------------------
// Session data
// ---------------------------------------------------------------------------

/** Every tutor, the live sessions of the semester, and who is expected on each. */
const loadSessionData = (semester: TutoringSemester) =>
  Effect.gen(function* () {
    const [tutorRows, sessionRows, links] = yield* Effect.all([
      rows<TutorRow>((db) => db.from("tutors").select("*")),
      rows<SessionRow>((db) =>
        db.from("tutoring_sessions").select("*").eq("semester_id", semester.id).is("archived_at", null),
      ),
      rows<{ session_id: string; scholar_uid: string }>((db) =>
        db.from("tutoring_session_scholars").select("session_id, scholar_uid"),
      ),
    ]);
    const scholarsBySession = new Map<string, string[]>();
    for (const link of links) {
      scholarsBySession.set(link.session_id, [...(scholarsBySession.get(link.session_id) ?? []), link.scholar_uid]);
    }
    return { tutorRows, sessionRows, scholarsBySession };
  });

const loadScholarNames = (uids: readonly string[]) =>
  Effect.gen(function* () {
    if (uids.length === 0) return new Map<string, string>();
    const roster = yield* rows<{ uid: string | null; first_name: string | null; last_name: string | null }>((db) =>
      db.from("user_roster").select("uid, first_name, last_name").in("uid", [...uids]),
    );
    return new Map(roster.flatMap((row) => (row.uid ? [[row.uid, fullName(row, row.uid)] as const] : [])));
  });

const groupBlocks = (availability: readonly AvailabilityRow[], owner: "tutor_id" | "scholar_uid") => {
  const byOwner = new Map<string, TimeBlock[]>();
  for (const row of availability) {
    const key = row[owner];
    if (key) byOwner.set(key, [...(byOwner.get(key) ?? []), toBlock(row)]);
  }
  return byOwner;
};

/** The lowercase tutor emails that appear in some profile's emails. */
const signedUpEmails = (tutorEmails: readonly string[]) =>
  Effect.gen(function* () {
    if (tutorEmails.length === 0) return new Set<string>();
    const profiles = yield* rows<{ emails: string[] | null }>((db) =>
      db.from("profiles").select("emails").overlaps("emails", [...tutorEmails]),
    );
    const known = new Set(tutorEmails);
    return new Set(profiles.flatMap((profile) => (profile.emails ?? []).map((email) => email.trim().toLowerCase())).filter((email) => known.has(email)));
  });

const bySlot = (x: { weekday: number; start_time: string; tutor_name: string }, y: typeof x) =>
  x.weekday - y.weekday || x.start_time.localeCompare(y.start_time) || x.tutor_name.localeCompare(y.tutor_name);

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** The coordinator's view. Developers manage; team leaders see the same data read-only. */
export const getOverview = (): Effect.Effect<TutoringOverview, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const role = yield* resolveRole();
    if (role.kind !== "manager" && role.kind !== "viewer") {
      return yield* new ForbiddenError({ reason: "Only the program coordinator and team leaders can see the tutoring overview" });
    }
    const semester = yield* activeSemester;

    const [data, availability, needs] = yield* Effect.all([
      loadSessionData(semester),
      rows<AvailabilityRow>((db) => db.from("tutoring_availability").select("*").eq("semester_id", semester.id)),
      rows<{ scholar_uid: string; courses: string[] }>((db) =>
        db.from("tutoring_needs").select("scholar_uid, courses").eq("semester_id", semester.id),
      ),
    ]);
    const { tutorRows, sessionRows, scholarsBySession } = data;
    const signedUp = yield* signedUpEmails(tutorRows.map((tutor) => tutor.email));

    const needers = needs.filter((need) => need.courses.length > 0);
    const names = yield* loadScholarNames([
      ...new Set([...needers.map((need) => need.scholar_uid), ...[...scholarsBySession.values()].flat()]),
    ]);
    const nameOf = (uid: string) => names.get(uid) ?? uid;

    const activeTutors = tutorRows.filter((tutor) => tutor.active);
    const tutorBlocks = groupBlocks(availability, "tutor_id");
    const scholarBlocks = groupBlocks(availability, "scholar_uid");
    const sessionsOf = (uid: string) =>
      new Set([...scholarsBySession.entries()].filter(([, uids]) => uids.includes(uid)).map(([id]) => id));

    const matchTutors: MatchTutor[] = activeTutors.map((tutor) => ({
      id: tutor.id,
      name: tutorName(tutor),
      courses: tutor.courses,
      availability: tutorBlocks.get(tutor.id) ?? [],
    }));
    const matchScholars: MatchScholar[] = needers.map((need) => ({
      uid: need.scholar_uid,
      name: nameOf(need.scholar_uid),
      courses: need.courses,
      availability: scholarBlocks.get(need.scholar_uid) ?? [],
      sessionIds: sessionsOf(need.scholar_uid),
    }));
    const activeTutorIds = new Set(activeTutors.map((tutor) => tutor.id));
    const weeklyOfActive = sessionRows.flatMap((row) =>
      activeTutorIds.has(row.tutor_id)
        ? [{ id: row.id, tutorId: row.tutor_id, weekday: row.weekday, start_time: clock(row.start_time), end_time: clock(row.end_time) }]
        : [],
    );

    const tutorsById = new Map(tutorRows.map((tutor) => [tutor.id, tutor]));
    const sessions: SessionSummary[] = sessionRows
      .map((row) => ({
        id: row.id,
        tutor_id: row.tutor_id,
        tutor_name: tutorName(tutorsById.get(row.tutor_id) ?? { first_name: "", last_name: "" }).trim(),
        courses: tutorsById.get(row.tutor_id)?.courses ?? [],
        weekday: row.weekday,
        start_time: clock(row.start_time),
        end_time: clock(row.end_time),
        scholars: (scholarsBySession.get(row.id) ?? []).map((uid) => ({ uid, name: nameOf(uid) })),
      }))
      .sort(bySlot);

    return {
      semester,
      can_manage: role.kind === "manager",
      matches: buildMatches({ scholars: matchScholars, tutors: matchTutors, sessions: weeklyOfActive }),
      coverage: buildCoverage(matchScholars, activeTutors),
      sessions,
      tutors: tutorRows
        .map((row) => toTutor(row, signedUp.has(row.email)))
        .sort((x, y) => x.last_name.localeCompare(y.last_name) || x.first_name.localeCompare(y.first_name)),
    };
  });

/** The caller's own courses, availability and the weekly sessions they are part of. */
export const getMine = (): Effect.Effect<MyTutoring, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const me = yield* resolveMyself();
    const semester = yield* activeSemester;
    const { sessionRows, tutorRows, scholarsBySession } = yield* loadSessionData(semester);
    const tutorsById = new Map(tutorRows.map((tutor) => [tutor.id, tutor]));

    const toMySession = (row: SessionRow, scholars: readonly string[]): MySession => {
      const tutor = tutorsById.get(row.tutor_id);
      return {
        id: row.id,
        weekday: row.weekday,
        start_time: clock(row.start_time),
        end_time: clock(row.end_time),
        tutor_name: tutor ? tutorName(tutor) : "",
        courses: tutor?.courses ?? [],
        scholars,
      };
    };

    if (me.kind === "tutor") {
      const availability = yield* rows<AvailabilityRow>((db) =>
        db.from("tutoring_availability").select("*").eq("semester_id", semester.id).eq("tutor_id", me.tutorId),
      );
      const mine = sessionRows.filter((session) => session.tutor_id === me.tutorId);
      const names = yield* loadScholarNames(mine.flatMap((session) => scholarsBySession.get(session.id) ?? []));
      return {
        role: "tutor",
        semester,
        courses: tutorsById.get(me.tutorId)?.courses ?? [],
        availability: availability.map(toBlock),
        sessions: mine
          .map((session) =>
            toMySession(session, (scholarsBySession.get(session.id) ?? []).map((uid) => names.get(uid) ?? uid)),
          )
          .sort(bySlot),
      };
    }

    const [availability, needs] = yield* Effect.all([
      rows<AvailabilityRow>((db) =>
        db.from("tutoring_availability").select("*").eq("semester_id", semester.id).eq("scholar_uid", me.uid),
      ),
      rows<{ courses: string[] }>((db) =>
        db.from("tutoring_needs").select("courses").eq("semester_id", semester.id).eq("scholar_uid", me.uid),
      ),
    ]);
    return {
      role: "scholar",
      semester,
      courses: first(needs)?.courses ?? [],
      availability: availability.map(toBlock),
      sessions: sessionRows
        .filter((session) => scholarsBySession.get(session.id)?.includes(me.uid))
        .map((session) => toMySession(session, []))
        .sort(bySlot),
    };
  });

// ---------------------------------------------------------------------------
// My courses and availability
// ---------------------------------------------------------------------------

/** Replace the caller's courses and weekly availability for the active semester. Safe to repeat. */
export const putMine = (
  input: MyTutoringInput,
): Effect.Effect<{ courses: readonly string[]; availability: readonly TimeBlock[] }, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const me = yield* resolveMyself();
    const semester = yield* activeSemester;
    const owner = me.kind === "tutor" ? { tutor_id: me.tutorId } : { scholar_uid: me.uid };
    const ownerColumn = me.kind === "tutor" ? "tutor_id" : "scholar_uid";
    const ownerId = me.kind === "tutor" ? me.tutorId : me.uid;

    if (me.kind === "tutor") {
      yield* write((db) => db.from("tutors").update({ courses: [...input.courses] }).eq("id", me.tutorId));
    } else {
      yield* write((db) =>
        db
          .from("tutoring_needs")
          .upsert({ scholar_uid: me.uid, semester_id: semester.id, courses: [...input.courses] }, { onConflict: "scholar_uid,semester_id" }),
      );
    }

    // Insert the new blocks before removing the old ones, so a failure never leaves the owner with none.
    const previous = yield* rows<{ id: string }>((db) =>
      db.from("tutoring_availability").select("id").eq("semester_id", semester.id).eq(ownerColumn, ownerId),
    );
    if (input.availability.length > 0) {
      yield* write((db) =>
        db.from("tutoring_availability").insert(
          input.availability.map((block) => ({ ...owner, semester_id: semester.id, ...block })),
        ),
      );
    }
    if (previous.length > 0) {
      yield* write((db) =>
        db.from("tutoring_availability").delete().in("id", previous.map((row) => row.id)),
      );
    }
    return { courses: input.courses, availability: input.availability };
  });

// ---------------------------------------------------------------------------
// Tutors
// ---------------------------------------------------------------------------

/** Add a tutor. They sign in later through the sign-up link and create their own profile. */
export const createTutor = (input: TutorInput): Effect.Effect<Tutor, ForbiddenError | ConflictError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireManager(yield* resolveRole());
    const existing = yield* rows<{ id: string }>((db) => db.from("tutors").select("id").eq("email", input.email));
    if (existing.length > 0) return yield* new ConflictError({ message: `${input.email} is already a tutor` });

    const created = first(
      yield* rows<TutorRow>((db) =>
        db
          .from("tutors")
          .insert({ first_name: input.first_name, last_name: input.last_name, email: input.email, courses: [...input.courses] })
          .select("*"),
      ),
    );
    if (!created) return yield* Effect.die(new Error("tutors insert returned no row"));

    return toTutor(created, false);
  });

/** The active tutor whose email is `email`, else null. */
const activeTutorByEmail = (email: string | null) =>
  Effect.gen(function* () {
    const normalized = email?.trim().toLowerCase();
    if (!normalized) return null;
    return first(yield* rows<TutorRow>((db) => db.from("tutors").select("*").eq("email", normalized).eq("active", true)));
  });

/** The name on file when the caller's email is an active tutor's, so sign-up can prefill and offer the tutor form. */
export const getTutorInvite = (): Effect.Effect<TutorInvite, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { email } = yield* CurrentCaller;
    const tutor = yield* activeTutorByEmail(email);
    return { tutor: tutor ? { first_name: tutor.first_name, last_name: tutor.last_name } : null };
  });

/**
 * Create the caller's Tutor profile. The caller must have no profile yet and an
 * email that matches an active tutor. The name they confirm is stored on the profile.
 */
export const createTutorProfile = (
  input: TutorProfileInput,
): Effect.Effect<{ first_name: string; last_name: string }, ForbiddenError | ConflictError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, email, realProfile } = yield* CurrentCaller;
    if (realProfile) return yield* new ConflictError({ message: "Profile already exists" });
    const tutor = yield* activeTutorByEmail(email);
    if (!tutor || !email) return yield* new ForbiddenError({ reason: "Your email is not on the active tutor list" });

    const { error } = yield* Effect.promise(async () =>
      getTypedServiceRoleClient()
        .from("profiles")
        .insert({
          id: userId,
          first_name: input.first_name,
          last_name: input.last_name,
          student_id: null,
          cohort: null,
          program_role: "Tutor",
          app_role: null,
          emails: [email.trim().toLowerCase()],
          status: null,
          mentee_count: 0,
          majors: [],
          minors: [],
          teams: [],
        }),
    );
    if (error) {
      const message = (error as { message?: string }).message ?? "";
      if (/duplicate key|unique constraint|profiles_pkey/i.test(message)) {
        return yield* new ConflictError({ message: "Profile already exists" });
      }
      return yield* Effect.die(error);
    }
    return { first_name: input.first_name, last_name: input.last_name };
  });

export const updateTutor = (
  id: string,
  patch: { courses?: readonly string[] | undefined; active?: boolean | undefined },
): Effect.Effect<Tutor, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireManager(yield* resolveRole());
    const changes: Tables["tutors"]["Update"] = {
      ...(patch.courses !== undefined ? { courses: [...patch.courses] } : {}),
      ...(patch.active !== undefined ? { active: patch.active } : {}),
    };
    const updated =
      Object.keys(changes).length > 0
        ? first(yield* rows<TutorRow>((db) => db.from("tutors").update(changes).eq("id", id).select("*")))
        : first(yield* rows<TutorRow>((db) => db.from("tutors").select("*").eq("id", id)));
    if (!updated) return yield* new NotFoundError({ resource: "Tutor", id });
    return toTutor(updated, (yield* signedUpEmails([updated.email])).has(updated.email));
  });

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export const createSession = (
  input: SessionInput,
): Effect.Effect<{ id: string }, ForbiddenError | NotFoundError | ValidationError, CurrentCaller> =>
  Effect.gen(function* () {
    const role = yield* resolveRole();
    yield* requireManager(role);
    const { userId } = yield* CurrentCaller;
    const semester = yield* activeSemester;

    const tutor = first(yield* rows<TutorRow>((db) => db.from("tutors").select("*").eq("id", input.tutor_id)));
    if (!tutor) return yield* new NotFoundError({ resource: "Tutor", id: input.tutor_id });
    if (!tutor.active) return yield* new ValidationError({ field: "tutor_id", message: "is not an active tutor" });

    const created = first(
      yield* rows<{ id: string }>((db) =>
        db
          .from("tutoring_sessions")
          .insert({
            semester_id: semester.id,
            tutor_id: input.tutor_id,
            weekday: input.weekday,
            start_time: input.start_time,
            end_time: input.end_time,
            created_by: userId,
          })
          .select("id"),
      ),
    );
    if (!created) return yield* Effect.die(new Error("tutoring_sessions insert returned no row"));
    return { id: created.id };
  });

const liveSession = (id: string) =>
  Effect.gen(function* () {
    const session = first(
      yield* rows<SessionRow>((db) => db.from("tutoring_sessions").select("*").eq("id", id).is("archived_at", null)),
    );
    if (!session) return yield* new NotFoundError({ resource: "Session", id });
    return session;
  });

export const archiveSession = (id: string): Effect.Effect<{ id: string }, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireManager(yield* resolveRole());
    const { asOf } = yield* CurrentCaller;
    yield* liveSession(id);
    yield* write((db) => db.from("tutoring_sessions").update({ archived_at: asOf.toISOString() }).eq("id", id));
    return { id };
  });

export const addSessionScholar = (
  id: string,
  uid: string,
): Effect.Effect<{ session_id: string; scholar_uid: string }, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireManager(yield* resolveRole());
    yield* liveSession(id);
    const scholar = yield* rows<{ uid: string | null }>((db) => db.from("user_roster").select("uid").eq("uid", uid));
    if (scholar.length === 0) return yield* new NotFoundError({ resource: "Scholar", id: uid });
    yield* write((db) =>
      db
        .from("tutoring_session_scholars")
        .upsert({ session_id: id, scholar_uid: uid }, { onConflict: "session_id,scholar_uid", ignoreDuplicates: true }),
    );
    return { session_id: id, scholar_uid: uid };
  });

export const removeSessionScholar = (
  id: string,
  uid: string,
): Effect.Effect<{ session_id: string; scholar_uid: string }, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireManager(yield* resolveRole());
    yield* liveSession(id);
    yield* write((db) => db.from("tutoring_session_scholars").delete().eq("session_id", id).eq("scholar_uid", uid));
    return { session_id: id, scholar_uid: uid };
  });
