/**
 * @file contracts/tutoring.ts
 * @module shared/contracts
 *
 * Contract for /api/tutoring. Paid tutors list the courses they cover and
 * their weekly availability; scholars list the courses they need and when
 * they are free. The Program Coordinator (a developer) matches them: creates
 * recurring weekly sessions, adds scholars to them, and copies a daily ELMS
 * announcement. The tutor, a manager, or an expected scholar can cancel one
 * date.
 *
 * Times are program-local (America/New_York) "HH:MM" on 30-minute steps.
 * Weekdays are ISO (Monday = 1 .. Sunday = 7). Dates are "YYYY-MM-DD".
 * An occurrence is a (session, date) pair; occurrences are derived, not stored.
 */
import { endpoint, Schema, SchemaTransformation, scholarId } from "../contract.js";

// ---------------------------------------------------------------------------
// Field schemas
// ---------------------------------------------------------------------------

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COURSE_PATTERN = /^[A-Z]{3,4}\d{3}[A-Z]?$/;

/** "math 140" becomes "MATH140". */
export function normalizeCourseCode(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}

/** The leading letters of a normalized course code: "MATH140" gives "MATH". */
export function courseDepartment(code: string): string {
  return /^[A-Z]+/.exec(code)?.[0] ?? code;
}

export const tutoringId = Schema.String.check(Schema.isPattern(UUID_PATTERN, { message: "must be an id" }));

/** A course code typed by a person; normalized, then checked. */
export const courseCode = Schema.String.pipe(
  Schema.decodeTo(
    Schema.String.check(Schema.isPattern(COURSE_PATTERN, { message: "must be a course code like MATH140" })),
    SchemaTransformation.transform({ decode: normalizeCourseCode, encode: (code: string) => code }),
  ),
);

/** Course codes, de-duplicated after normalizing. */
export const courseList = Schema.Array(courseCode)
  .check(Schema.isMaxLength(30, { message: "can list at most 30 courses" }))
  .pipe(
    Schema.decodeTo(
      Schema.Array(Schema.String),
      SchemaTransformation.transform<readonly string[], readonly string[]>({
        decode: (codes) => [...new Set(codes)],
        encode: (codes) => codes,
      }),
    ),
  );

const WEEKDAY_MESSAGE = "must be a weekday from 1 (Monday) to 7 (Sunday)";
export const weekday = Schema.Number.annotate({ message: WEEKDAY_MESSAGE }).check(
  Schema.isInt({ message: WEEKDAY_MESSAGE }),
  Schema.isBetween({ minimum: 1, maximum: 7 }, { message: WEEKDAY_MESSAGE }),
);

/** "HH:MM" on a 30-minute step. */
export const timeOfDay = Schema.String.check(
  Schema.isPattern(/^([01]\d|2[0-3]):(00|30)$/, { message: "must be a time on the half hour (HH:00 or HH:30)" }),
);

/** A calendar date, "YYYY-MM-DD" (program-local). */
export const isoDate = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, { message: "must be a date (YYYY-MM-DD)" }),
);

const endAfterStart = Schema.makeFilter((value: { start_time: string; end_time: string }) =>
  value.end_time > value.start_time ? undefined : "end_time must be after start_time",
);

/** A weekly free block, or a session's weekly slot. */
export const timeBlock = Schema.Struct({
  weekday,
  start_time: timeOfDay,
  end_time: timeOfDay,
}).check(endAfterStart);
export type TimeBlock = typeof timeBlock.Type;

const reason = Schema.optional(
  Schema.NullOr(Schema.String.check(Schema.isMaxLength(500, { message: "must be 500 characters or fewer" }))),
);

// ---------------------------------------------------------------------------
// Output shapes
// ---------------------------------------------------------------------------

export const tutoringSemester = Schema.Struct({
  id: Schema.Number,
  name: Schema.String,
  start_date: Schema.String,
  end_date: Schema.String,
});
export type TutoringSemester = typeof tutoringSemester.Type;

export const tutor = Schema.Struct({
  id: Schema.String,
  first_name: Schema.String,
  last_name: Schema.String,
  email: Schema.String,
  courses: Schema.Array(Schema.String),
  active: Schema.Boolean,
});
export type Tutor = typeof tutor.Type;

const occurrenceStatus = Schema.Literals(["scheduled", "cancelled"]);

/** One session on one date. */
export const occurrence = Schema.Struct({
  session_id: Schema.String,
  date: Schema.String,
  start_time: Schema.String,
  end_time: Schema.String,
  location: Schema.String,
  tutor_name: Schema.String,
  courses: Schema.Array(Schema.String),
  status: occurrenceStatus,
  cancel_reason: Schema.NullOr(Schema.String),
  /** Matched scholars minus those who said "not coming" that date. 0 is allowed; the tutor still shows up. */
  expected_count: Schema.Number,
});
export type Occurrence = typeof occurrence.Type;

const scholarRef = Schema.Struct({ uid: Schema.String, name: Schema.String });

export const sessionSummary = Schema.Struct({
  id: Schema.String,
  tutor_id: Schema.String,
  tutor_name: Schema.String,
  courses: Schema.Array(Schema.String),
  weekday: Schema.NullOr(Schema.Number),
  one_off_date: Schema.NullOr(Schema.String),
  start_time: Schema.String,
  end_time: Schema.String,
  location: Schema.String,
  scholars: Schema.Array(scholarRef),
  /** The next two weeks, soonest first. */
  upcoming: Schema.Array(occurrence),
});
export type SessionSummary = typeof sessionSummary.Type;

const matchKind = Schema.Literals(["exact", "department"]);

export const sessionSuggestion = Schema.Struct({
  session_id: Schema.String,
  tutor_name: Schema.String,
  weekday: Schema.Number,
  start_time: Schema.String,
  end_time: Schema.String,
  location: Schema.String,
  /** Needed courses this tutor covers. */
  courses: Schema.Array(Schema.String),
  match: matchKind,
  already_on: Schema.Boolean,
  reason: Schema.String,
});
export type SessionSuggestion = typeof sessionSuggestion.Type;

export const tutorSuggestion = Schema.Struct({
  tutor_id: Schema.String,
  tutor_name: Schema.String,
  courses: Schema.Array(Schema.String),
  match: matchKind,
  /** Where the tutor and scholar are both free for at least 60 minutes. */
  windows: Schema.Array(timeBlock),
  overlap_minutes: Schema.Number,
  reason: Schema.String,
});
export type TutorSuggestion = typeof tutorSuggestion.Type;

export const scholarMatch = Schema.Struct({
  scholar_uid: Schema.String,
  name: Schema.String,
  courses: Schema.Array(Schema.String),
  sessions: Schema.Array(sessionSuggestion),
  tutors: Schema.Array(tutorSuggestion),
});
export type ScholarMatch = typeof scholarMatch.Type;

export const courseCoverage = Schema.Struct({
  course: Schema.String,
  scholars_needing: Schema.Number,
  tutors_exact: Schema.Number,
  tutors_department: Schema.Number,
});
export type CourseCoverage = typeof courseCoverage.Type;

export const tutoringOverview = Schema.Struct({
  semester: tutoringSemester,
  /** The caller may change things (developers). Team leaders see the same data read-only. */
  can_manage: Schema.Boolean,
  today: Schema.Struct({
    date: Schema.String,
    /** Sorted by start time. Cancelled ones are included here and left out of the announcement. */
    occurrences: Schema.Array(occurrence),
    /** Plain text for an ELMS announcement. */
    announcement: Schema.String,
  }),
  matches: Schema.Array(scholarMatch),
  coverage: Schema.Array(courseCoverage),
  sessions: Schema.Array(sessionSummary),
  tutors: Schema.Array(tutor),
});
export type TutoringOverview = typeof tutoringOverview.Type;

export const myOccurrence = Schema.Struct({
  ...occurrence.fields,
  /** Scholars only: they told us they are not coming that date. */
  not_coming: Schema.Boolean,
});
export type MyOccurrence = typeof myOccurrence.Type;

export const myTutoring = Schema.Struct({
  role: Schema.Literals(["tutor", "scholar"]),
  semester: tutoringSemester,
  courses: Schema.Array(Schema.String),
  availability: Schema.Array(timeBlock),
  /** The next 14 days. */
  upcoming: Schema.Array(myOccurrence),
});
export type MyTutoring = typeof myTutoring.Type;

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

export const myTutoringInput = Schema.Struct({
  courses: courseList,
  availability: Schema.Array(timeBlock).check(Schema.isMaxLength(70, { message: "can list at most 70 blocks" })),
});
export type MyTutoringInput = typeof myTutoringInput.Type;

export const tutorInput = Schema.Struct({
  first_name: Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(100, { message: "must be 100 characters or fewer" }),
  ),
  last_name: Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(100, { message: "must be 100 characters or fewer" }),
  ),
  email: Schema.Trim.check(
    Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: "must be an email address" }),
  ).pipe(
    Schema.decodeTo(
      Schema.String,
      SchemaTransformation.transform({
        decode: (email: string) => email.toLowerCase(),
        encode: (email: string) => email,
      }),
    ),
  ),
  courses: courseList,
});
export type TutorInput = typeof tutorInput.Type;

export const tutorPatch = Schema.Struct({
  courses: Schema.optional(courseList),
  active: Schema.optional(Schema.Boolean),
});

const exactlyOneSchedule = Schema.makeFilter(
  (value: { weekday: number | null; one_off_date: string | null }) =>
    (value.weekday === null) !== (value.one_off_date === null)
      ? undefined
      : "set either weekday (weekly) or one_off_date (one date), not both",
);

export const sessionInput = Schema.Struct({
  tutor_id: tutoringId,
  weekday: Schema.NullOr(weekday),
  one_off_date: Schema.NullOr(isoDate),
  start_time: timeOfDay,
  end_time: timeOfDay,
  location: Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(200, { message: "must be 200 characters or fewer" }),
  ),
})
  .check(endAfterStart)
  .check(exactlyOneSchedule);
export type SessionInput = typeof sessionInput.Type;

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

const idRef = Schema.Struct({ id: Schema.String });
const sessionParams = Schema.Struct({ id: tutoringId });
const sessionScholarParams = Schema.Struct({ id: tutoringId, uid: scholarId });
const occurrenceParams = Schema.Struct({ id: tutoringId, date: isoDate });

/** Everything the coordinator needs: today, matches, coverage, sessions, tutors. */
export const getTutoringOverview = endpoint({
  method: "GET",
  path: "/api/tutoring/overview",
  access: "team_leader",
  output: tutoringOverview,
});

/** The caller's own courses, availability and upcoming sessions (a tutor or a scholar). */
export const getMyTutoring = endpoint({
  method: "GET",
  path: "/api/tutoring/mine",
  access: "authenticated",
  output: myTutoring,
});

/** Replace the caller's courses and weekly availability for the active semester. */
export const putMyTutoring = endpoint({
  method: "PUT",
  path: "/api/tutoring/mine",
  access: "authenticated",
  body: myTutoringInput,
  output: Schema.Struct({ courses: Schema.Array(Schema.String), availability: Schema.Array(timeBlock) }),
});

export const createTutor = endpoint({
  method: "POST",
  path: "/api/tutoring/tutors",
  access: "developer",
  body: tutorInput,
  output: tutor,
  status: 201,
});

export const updateTutor = endpoint({
  method: "PATCH",
  path: "/api/tutoring/tutors/:id",
  access: "developer",
  params: sessionParams,
  body: tutorPatch,
  output: tutor,
});

export const createSession = endpoint({
  method: "POST",
  path: "/api/tutoring/sessions",
  access: "developer",
  body: sessionInput,
  output: idRef,
  status: 201,
});

/** Archive a session. It stops occurring; past cancellations are kept. */
export const archiveSession = endpoint({
  method: "PATCH",
  path: "/api/tutoring/sessions/:id",
  access: "developer",
  params: sessionParams,
  body: Schema.Struct({ archived: Schema.Literal(true) }),
  output: idRef,
});

const sessionScholarOutput = Schema.Struct({ session_id: Schema.String, scholar_uid: Schema.String });

export const addSessionScholar = endpoint({
  method: "PUT",
  path: "/api/tutoring/sessions/:id/scholars/:uid",
  access: "developer",
  params: sessionScholarParams,
  output: sessionScholarOutput,
});

export const removeSessionScholar = endpoint({
  method: "DELETE",
  path: "/api/tutoring/sessions/:id/scholars/:uid",
  access: "developer",
  params: sessionScholarParams,
  output: sessionScholarOutput,
});

const cancellationOutput = Schema.Struct({ session_id: Schema.String, date: Schema.String, cancelled: Schema.Boolean });

/** Cancel one date. The session's tutor or a manager. */
export const cancelOccurrence = endpoint({
  method: "PUT",
  path: "/api/tutoring/sessions/:id/occurrences/:date/cancellation",
  access: "authenticated",
  params: occurrenceParams,
  body: Schema.Struct({ reason }),
  output: cancellationOutput,
});

export const uncancelOccurrence = endpoint({
  method: "DELETE",
  path: "/api/tutoring/sessions/:id/occurrences/:date/cancellation",
  access: "authenticated",
  params: occurrenceParams,
  output: cancellationOutput,
});

const absenceOutput = Schema.Struct({ session_id: Schema.String, date: Schema.String, not_coming: Schema.Boolean });

/** An expected scholar says they are not coming on one date. */
export const markAbsent = endpoint({
  method: "PUT",
  path: "/api/tutoring/sessions/:id/occurrences/:date/absence",
  access: "authenticated",
  params: occurrenceParams,
  output: absenceOutput,
});

export const markComing = endpoint({
  method: "DELETE",
  path: "/api/tutoring/sessions/:id/occurrences/:date/absence",
  access: "authenticated",
  params: occurrenceParams,
  output: absenceOutput,
});
