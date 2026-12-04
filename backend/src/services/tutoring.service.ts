/**
 * @file tutoring.service.ts
 * @module backend/services
 *
 * Tutoring: match paid tutors to scholars by course and time, run recurring
 * weekly group sessions, and cancel single dates. Contract:
 * @css-atlas/shared/contracts/tutoring. Table notes live in the
 * 20261205120000_tutoring migration.
 *
 * The tables have no client RLS policies, so this service reads and writes
 * with the service-role client and decides access itself. Who the caller is
 * is resolved once into a `TutoringRole`; every operation starts from it.
 *
 * ## Responsibilities
 * - Resolve the caller as manager, viewer, tutor or scholar
 * - Build the coordinator overview (today, matches, coverage, sessions, tutors)
 * - Let a tutor or scholar read and replace their own courses and availability
 * - Add tutors (with a roster row so they can sign in), create and archive sessions,
 *   add and remove expected scholars
 * - Cancel a date (tutor or manager) and mark one scholar absent for a date
 *
 * ## What does NOT belong here
 * - Matching and occurrence rules (tutoring-matching.ts, tutoring-occurrences.ts)
 * - Tutor report logs (the Google Form intake, a separate feature)
 */
import { Effect } from "effect";
import type {
  MyTutoring,
  MyTutoringInput,
  SessionInput,
  SessionSummary,
  TimeBlock,
  Tutor,
  TutorInput,
  TutoringOverview,
  TutoringSemester,
} from "@css-atlas/shared/contracts/tutoring";
import { CurrentCaller } from "../context/current-caller.js";
import { getTypedServiceRoleClient, type AppSupabaseClient } from "../supabase/client.js";
import type { Database } from "../supabase/database.types.js";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../utils/domain-error.js";
import { easternIsoDate } from "./assignment.service.js";
import { buildCoverage, buildMatches, type MatchScholar, type MatchTutor } from "./tutoring-matching.js";
import {
  buildAnnouncement,
  occurrenceDates,
  occurrenceKey,
  occurrencesBetween,
  windowFrom,
  type OccurrenceContext,
  type OccurrenceSession,
} from "./tutoring-occurrences.js";
import { clock } from "./tutoring-time.js";

type Tables = Database["public"]["Tables"];
type TutorRow = Tables["tutors"]["Row"];
type SessionRow = Tables["tutoring_sessions"]["Row"];
type AvailabilityRow = Tables["tutoring_availability"]["Row"];

/** How far ahead the overview and "mine" look. */
const OVERVIEW_DAYS = 14;
const UPCOMING_DAYS = 14;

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

const toTutor = (row: TutorRow): Tutor => ({
  id: row.id,
  first_name: row.first_name,
  last_name: row.last_name,
  email: row.email,
  courses: row.courses,
  active: row.active,
});

const toBlock = (row: Pick<AvailabilityRow, "weekday" | "start_time" | "end_time">): TimeBlock => ({
  weekday: row.weekday,
  start_time: clock(row.start_time),
  end_time: clock(row.end_time),
});

const toOccurrenceSession = (row: SessionRow): OccurrenceSession => ({
  id: row.id,
  tutor_id: row.tutor_id,
  weekday: row.weekday,
  one_off_date: row.one_off_date,
  start_time: clock(row.start_time),
  end_time: clock(row.end_time),
  location: row.location,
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
// Occurrence data
// ---------------------------------------------------------------------------

interface OccurrenceData {
  tutorRows: TutorRow[];
  sessionRows: SessionRow[];
  /** session id → expected scholar uids */
  scholarsBySession: Map<string, string[]>;
  context: OccurrenceContext;
}

/** Tutors, live sessions and the cancellations and absences from `from` to `to`. */
const loadOccurrenceData = (semester: TutoringSemester, from: string, to: string) =>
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
    const ids = sessionRows.map((session) => session.id);
    const [cancelled, absent] = ids.length
      ? yield* Effect.all([
          rows<{ session_id: string; date: string; reason: string | null }>((db) =>
            db.from("tutoring_cancellations").select("session_id, date, reason").in("session_id", ids).gte("date", from).lte("date", to),
          ),
          rows<{ session_id: string; date: string; scholar_uid: string }>((db) =>
            db.from("tutoring_absences").select("session_id, date, scholar_uid").in("session_id", ids).gte("date", from).lte("date", to),
          ),
        ])
      : [[], []];

    const scholarsBySession = new Map<string, string[]>();
    for (const link of links) {
      scholarsBySession.set(link.session_id, [...(scholarsBySession.get(link.session_id) ?? []), link.scholar_uid]);
    }
    const absences = new Map<string, Set<string>>();
    for (const row of absent) {
      const key = occurrenceKey(row.session_id, row.date);
      absences.set(key, (absences.get(key) ?? new Set<string>()).add(row.scholar_uid));
    }
    const context: OccurrenceContext = {
      tutors: new Map(tutorRows.map((tutor) => [tutor.id, { name: tutorName(tutor), courses: tutor.courses }])),
      scholarsBySession,
      cancellations: new Map(cancelled.map((row) => [occurrenceKey(row.session_id, row.date), row.reason])),
      absences,
    };
    const data: OccurrenceData = { tutorRows, sessionRows, scholarsBySession, context };
    return data;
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
    const { asOf } = yield* CurrentCaller;
    const today = easternIsoDate(asOf);
    const semester = yield* activeSemester;
    const [, horizon] = windowFrom(today, OVERVIEW_DAYS);

    const [data, availability, needs] = yield* Effect.all([
      loadOccurrenceData(semester, today, horizon),
      rows<AvailabilityRow>((db) => db.from("tutoring_availability").select("*").eq("semester_id", semester.id)),
      rows<{ scholar_uid: string; courses: string[] }>((db) =>
        db.from("tutoring_needs").select("scholar_uid, courses").eq("semester_id", semester.id),
      ),
    ]);
    const { tutorRows, sessionRows, scholarsBySession, context } = data;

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
      row.weekday !== null && activeTutorIds.has(row.tutor_id)
        ? [{ id: row.id, tutorId: row.tutor_id, weekday: row.weekday, start_time: clock(row.start_time), end_time: clock(row.end_time), location: row.location }]
        : [],
    );

    const todays = occurrencesBetween(sessionRows.map(toOccurrenceSession), semester, today, today, context);
    const sessions: SessionSummary[] = sessionRows
      .map(toOccurrenceSession)
      .map((session) => ({
        id: session.id,
        tutor_id: session.tutor_id,
        tutor_name: context.tutors.get(session.tutor_id)?.name ?? "",
        courses: context.tutors.get(session.tutor_id)?.courses ?? [],
        weekday: session.weekday,
        one_off_date: session.one_off_date,
        start_time: session.start_time,
        end_time: session.end_time,
        location: session.location,
        scholars: (scholarsBySession.get(session.id) ?? []).map((uid) => ({ uid, name: nameOf(uid) })),
        upcoming: occurrencesBetween([session], semester, today, horizon, context),
      }))
      .sort(
        (x, y) =>
          (x.weekday ?? 8) - (y.weekday ?? 8) ||
          (x.one_off_date ?? "").localeCompare(y.one_off_date ?? "") ||
          x.start_time.localeCompare(y.start_time) ||
          x.tutor_name.localeCompare(y.tutor_name),
      );

    return {
      semester,
      can_manage: role.kind === "manager",
      today: { date: today, occurrences: todays, announcement: buildAnnouncement(today, todays) },
      matches: buildMatches({ scholars: matchScholars, tutors: matchTutors, sessions: weeklyOfActive }),
      coverage: buildCoverage(matchScholars, activeTutors),
      sessions,
      tutors: tutorRows
        .map(toTutor)
        .sort((x, y) => x.last_name.localeCompare(y.last_name) || x.first_name.localeCompare(y.first_name)),
    };
  });

/** The caller's own courses, availability and the next 14 days of their sessions. */
export const getMine = (): Effect.Effect<MyTutoring, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const me = yield* resolveMyself();
    const { asOf } = yield* CurrentCaller;
    const today = easternIsoDate(asOf);
    const semester = yield* activeSemester;
    const [, horizon] = windowFrom(today, UPCOMING_DAYS);
    const data = yield* loadOccurrenceData(semester, today, horizon);
    const { context, sessionRows, tutorRows, scholarsBySession } = data;

    if (me.kind === "tutor") {
      const availability = yield* rows<AvailabilityRow>((db) =>
        db.from("tutoring_availability").select("*").eq("semester_id", semester.id).eq("tutor_id", me.tutorId),
      );
      const mine = sessionRows.filter((session) => session.tutor_id === me.tutorId).map(toOccurrenceSession);
      return {
        role: "tutor",
        semester,
        courses: tutorRows.find((tutor) => tutor.id === me.tutorId)?.courses ?? [],
        availability: availability.map(toBlock),
        upcoming: occurrencesBetween(mine, semester, today, horizon, context).map((o) => ({ ...o, not_coming: false })),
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
    const mine = sessionRows
      .filter((session) => scholarsBySession.get(session.id)?.includes(me.uid))
      .map(toOccurrenceSession);
    return {
      role: "scholar",
      semester,
      courses: first(needs)?.courses ?? [],
      availability: availability.map(toBlock),
      upcoming: occurrencesBetween(mine, semester, today, horizon, context).map((o) => ({
        ...o,
        not_coming: context.absences.get(occurrenceKey(o.session_id, o.date))?.has(me.uid) ?? false,
      })),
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

/**
 * Add a tutor and, unless that email already has a roster row, a roster row
 * (program_role "Tutor", status "tutor") so they can sign in. Their status is
 * not "enrolled", so they stay out of memo and team-leader stats.
 */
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

    const roster = yield* rows<{ id: number }>((db) => db.from("user_roster").select("id").eq("email", input.email));
    if (roster.length === 0) {
      yield* write((db) =>
        db.from("user_roster").insert({
          first_name: input.first_name,
          last_name: input.last_name,
          email: input.email,
          program_role: "Tutor",
          status: "tutor",
          app_role: null,
        }),
      );
    }
    return toTutor(created);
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
    return toTutor(updated);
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
    if (input.one_off_date !== null && occurrenceDates(input, semester, input.one_off_date, input.one_off_date).length === 0) {
      return yield* new ValidationError({ field: "one_off_date", message: "must be a date in the active semester" });
    }

    const created = first(
      yield* rows<{ id: string }>((db) =>
        db
          .from("tutoring_sessions")
          .insert({
            semester_id: semester.id,
            tutor_id: input.tutor_id,
            weekday: input.weekday,
            one_off_date: input.one_off_date,
            start_time: input.start_time,
            end_time: input.end_time,
            location: input.location,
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

// ---------------------------------------------------------------------------
// One date: cancellation and absence
// ---------------------------------------------------------------------------

/** The session, and a check that it meets on `date` in the active semester. */
const sessionMeetingOn = (id: string, date: string) =>
  Effect.gen(function* () {
    const session = yield* liveSession(id);
    const semester = yield* activeSemester;
    if (occurrenceDates(session, semester, date, date).length === 0) {
      return yield* new ValidationError({ field: "date", message: "is not a date this session meets" });
    }
    return session;
  });

/** Cancel one date. Allowed for a manager and for the session's own tutor. Safe to repeat. */
export const cancelOccurrence = (
  id: string,
  date: string,
  reason: string | null,
): Effect.Effect<{ session_id: string; date: string; cancelled: boolean }, ForbiddenError | NotFoundError | ValidationError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId } = yield* CurrentCaller;
    yield* requireCanCancel(id);
    yield* sessionMeetingOn(id, date);
    yield* write((db) =>
      db
        .from("tutoring_cancellations")
        .upsert(
          { session_id: id, date, cancelled_by: userId, reason: reason?.trim() ? reason.trim() : null },
          { onConflict: "session_id,date" },
        ),
    );
    return { session_id: id, date, cancelled: true };
  });

export const uncancelOccurrence = (
  id: string,
  date: string,
): Effect.Effect<{ session_id: string; date: string; cancelled: boolean }, ForbiddenError | NotFoundError | ValidationError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireCanCancel(id);
    yield* sessionMeetingOn(id, date);
    yield* write((db) => db.from("tutoring_cancellations").delete().eq("session_id", id).eq("date", date));
    return { session_id: id, date, cancelled: false };
  });

/** A manager, or the tutor who owns this session. */
const requireCanCancel = (id: string): Effect.Effect<void, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const role = yield* resolveRole();
    if (role.kind === "manager") return;
    const session = yield* liveSession(id);
    if (role.kind === "tutor" && role.tutorId === session.tutor_id) return;
    return yield* new ForbiddenError({ reason: "Only the session's tutor or the program coordinator can cancel it" });
  });

/** The scholar the caller is, who must be expected on the session. */
const expectedScholar = (id: string): Effect.Effect<string, ForbiddenError | NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { profile } = yield* CurrentCaller;
    yield* liveSession(id);
    const uid = profile?.student_id;
    const expected = uid
      ? yield* rows<{ scholar_uid: string }>((db) =>
          db.from("tutoring_session_scholars").select("scholar_uid").eq("session_id", id).eq("scholar_uid", uid),
        )
      : [];
    if (!uid || expected.length === 0) {
      return yield* new ForbiddenError({ reason: "Only scholars matched to this session can mark themselves absent" });
    }
    return uid;
  });

export const markAbsent = (
  id: string,
  date: string,
): Effect.Effect<{ session_id: string; date: string; not_coming: boolean }, ForbiddenError | NotFoundError | ValidationError, CurrentCaller> =>
  Effect.gen(function* () {
    const uid = yield* expectedScholar(id);
    yield* sessionMeetingOn(id, date);
    yield* write((db) =>
      db
        .from("tutoring_absences")
        .upsert({ session_id: id, date, scholar_uid: uid }, { onConflict: "session_id,date,scholar_uid", ignoreDuplicates: true }),
    );
    return { session_id: id, date, not_coming: true };
  });

export const markComing = (
  id: string,
  date: string,
): Effect.Effect<{ session_id: string; date: string; not_coming: boolean }, ForbiddenError | NotFoundError | ValidationError, CurrentCaller> =>
  Effect.gen(function* () {
    const uid = yield* expectedScholar(id);
    yield* sessionMeetingOn(id, date);
    yield* write((db) =>
      db.from("tutoring_absences").delete().eq("session_id", id).eq("date", date).eq("scholar_uid", uid),
    );
    return { session_id: id, date, not_coming: false };
  });
