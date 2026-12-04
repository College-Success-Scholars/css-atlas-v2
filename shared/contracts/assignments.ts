/**
 * @file contracts/assignments.ts
 * @module shared/contracts
 *
 * Contract for /api/assignments — forms and tasks the Program Coordinator sends
 * to team leaders (gala sign-ups, retreat sign-ups, volunteering), shown on the
 * Personal page so they don't get lost in Slack history.
 *
 * An assignment goes to every team leader when `audience_teams` is empty, or to
 * the profiles whose `teams` include one of the listed teams. Each team leader
 * can check an assignment off; that mark is private to them.
 */
import { endpoint, Schema, SchemaTransformation } from "../contract.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const assignmentId = Schema.String.check(Schema.isPattern(UUID_PATTERN, { message: "must be an assignment id" }));

/** A team name as stored in profiles.teams, e.g. "database" or "eboard". */
export const teamName = Schema.Trim.check(
  Schema.isPattern(/^[a-z0-9_-]{1,40}$/, { message: "must be a team name (lowercase letters, numbers, - or _)" }),
);

/** Trimmed text, with blank text becoming null. */
const optionalMessage = Schema.NullOr(
  Schema.String.check(Schema.isMaxLength(2000, { message: "must be 2000 characters or fewer" })),
).pipe(
  Schema.decodeTo(
    Schema.NullOr(Schema.String),
    SchemaTransformation.transform({
      decode: (text: string | null) => (text?.trim() ? text.trim() : null),
      encode: (text: string | null) => text,
    }),
  ),
);

/** A calendar date, "YYYY-MM-DD" (program-local, America/New_York). */
const isoDate = Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, { message: "must be a date (YYYY-MM-DD)" }));

/**
 * What the Program Coordinator fills in. Exported so the form runs the same
 * validation before submitting.
 */
export const assignmentInput = Schema.Struct({
  title: Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(200, { message: "must be 200 characters or fewer" }),
  ),
  form_url: Schema.Trim.check(
    Schema.isPattern(/^https:\/\/\S+$/, { message: "must be a link starting with https://" }),
    Schema.isMaxLength(2000, { message: "must be 2000 characters or fewer" }),
  ),
  message: optionalMessage,
  due_date: Schema.NullOr(isoDate),
  /** Empty means every team leader. */
  audience_teams: Schema.Array(teamName).check(Schema.isMaxLength(20, { message: "can list at most 20 teams" })),
});
export type AssignmentInput = typeof assignmentInput.Type;

export const assignment = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  form_url: Schema.String,
  message: Schema.NullOr(Schema.String),
  due_date: Schema.NullOr(Schema.String),
  audience_teams: Schema.Array(Schema.String),
  created_at: Schema.String,
  /** Due date is before today (America/New_York). */
  is_past_due: Schema.Boolean,
  /** The caller is in this assignment's audience. A manager also sees ones that are not. */
  assigned_to_me: Schema.Boolean,
  /** The caller checked it off. Private to the caller. */
  completed: Schema.Boolean,
});
export type Assignment = typeof assignment.Type;

export const assignmentList = Schema.Struct({
  /** Sorted by due date, soonest first; undated last. */
  assignments: Schema.Array(assignment),
  /** The caller may create, edit and archive (developers, which includes the Program Coordinator). */
  can_manage: Schema.Boolean,
  /** Teams that appear on any profile, for the audience picker. Empty unless can_manage. */
  available_teams: Schema.Array(Schema.String),
});
export type AssignmentList = typeof assignmentList.Type;

const assignmentRef = Schema.Struct({ id: Schema.String });

/** Active assignments for the caller: their own, or every one for a manager. */
export const listAssignments = endpoint({
  method: "GET",
  path: "/api/assignments",
  access: "team_leader",
  output: assignmentList,
});

export const createAssignment = endpoint({
  method: "POST",
  path: "/api/assignments",
  access: "developer",
  body: assignmentInput,
  output: assignmentRef,
  status: 201,
});

export const updateAssignment = endpoint({
  method: "PUT",
  path: "/api/assignments/:id",
  access: "developer",
  params: Schema.Struct({ id: assignmentId }),
  body: assignmentInput,
  output: assignmentRef,
});

/** Hide an assignment from everyone. Completions are kept. */
export const archiveAssignment = endpoint({
  method: "POST",
  path: "/api/assignments/:id/archive",
  access: "developer",
  params: Schema.Struct({ id: assignmentId }),
  output: assignmentRef,
});

/** Check an assignment off, or uncheck it, for the caller only. */
export const setAssignmentCompletion = endpoint({
  method: "PUT",
  path: "/api/assignments/:id/completion",
  access: "team_leader",
  params: Schema.Struct({ id: assignmentId }),
  body: Schema.Struct({ completed: Schema.Boolean }),
  output: Schema.Struct({ id: Schema.String, completed: Schema.Boolean }),
});
