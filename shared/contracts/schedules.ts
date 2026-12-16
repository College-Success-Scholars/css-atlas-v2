/**
 * @file contracts/schedules.ts
 * @module shared/contracts
 *
 * Contract for scholar schedule changes. A team leader requests a change to a
 * scholar's standing front desk (FD) and study session (SS) slots for a range
 * of campus weeks; an approver approves or rejects it, or edits directly.
 * Slots combine into the schedule in effect through shared/schedule.ts.
 *
 * Endpoints that approvers use have access "team_leader" and the service
 * checks canApproveScheduleChanges, so widening the approver rule is one line.
 */
import { campusWeekNumber, endpoint, Schema, SchemaTransformation, scholarId } from "../contract.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CLOCK_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const scheduleChangeId = Schema.String.check(
  Schema.isPattern(UUID_PATTERN, { message: "must be a schedule change id" }),
);

export const shiftKind = Schema.Literals(["front_desk", "study_session"]).annotate({
  message: "must be front_desk or study_session",
});

const clock = Schema.String.check(Schema.isPattern(CLOCK_PATTERN, { message: "must be a time (HH:MM)" }));

/** One standing shift. day_of_week is 0 (Sunday) to 6. */
export const slot = Schema.Struct({
  kind: shiftKind,
  day_of_week: Schema.Number.check(
    Schema.isInt({ message: "must be a whole number" }),
    Schema.isBetween({ minimum: 0, maximum: 6 }, { message: "must be 0 (Sunday) to 6" }),
  ),
  start_time: clock,
  end_time: clock,
});

const isoDate = Schema.String;

export const campusWeek = Schema.Struct({ week: Schema.Number, start_date: isoDate, end_date: isoDate });

/** An approved change, as shared/schedule.ts resolveTimeline takes it. */
export const appliedChange = Schema.Struct({
  id: Schema.String,
  kinds: Schema.Array(shiftKind),
  start_date: isoDate,
  end_date: Schema.NullOr(isoDate),
  decided_at: Schema.String,
  slots: Schema.Array(slot),
});

export const scheduleStatus = Schema.Literals(["pending", "approved", "rejected", "cancelled"]);
export type ScheduleStatus = typeof scheduleStatus.Type;

const requiredMinutes = Schema.Struct({ front_desk: Schema.Number, study_session: Schema.Number });

/** One change or request, with what it does to the schedule in effect at its start. */
export const scheduleChange = Schema.Struct({
  id: Schema.String,
  status: scheduleStatus,
  /** An approver saved it themselves; there was no request. */
  direct: Schema.Boolean,
  /** The one-time import from the sign-up sheet. */
  imported: Schema.Boolean,
  kinds: Schema.Array(shiftKind),
  start_week: Schema.Number,
  end_week: Schema.NullOr(Schema.Number),
  reason: Schema.String,
  decision_note: Schema.NullOr(Schema.String),
  requested_by_name: Schema.NullOr(Schema.String),
  decided_by_name: Schema.NullOr(Schema.String),
  requested_at: Schema.String,
  decided_at: Schema.NullOr(Schema.String),
  /** Against the schedule in effect at its start, for the kinds it sets. */
  removed: Schema.Array(slot),
  added: Schema.Array(slot),
});
export type ScheduleChange = typeof scheduleChange.Type;

export const pendingScheduleRequest = Schema.Struct({
  ...scheduleChange.fields,
  /** A change for this scholar was approved after this was submitted. It can only be rejected. */
  out_of_date: Schema.Boolean,
  /** The caller submitted it, so they may cancel it. */
  is_mine: Schema.Boolean,
});
export type PendingScheduleRequest = typeof pendingScheduleRequest.Type;

export const scholarSchedule = Schema.Struct({
  scholar_id: Schema.String,
  scholar_name: Schema.String,
  /** Required minutes per week. Never edited here. */
  required: requiredMinutes,
  semester: Schema.Struct({ id: Schema.Number, name: Schema.String, start_date: isoDate, end_date: isoDate }),
  /** Every campus week that overlaps the semester. */
  weeks: Schema.Array(campusWeek),
  /** Today, Eastern. */
  today: isoDate,
  /** The semester week containing today, or the nearest one when today is outside it. */
  current_week: Schema.Number,
  applied: Schema.Array(appliedChange),
  /** Every change, newest first. */
  history: Schema.Array(scheduleChange),
  pending: Schema.NullOr(pendingScheduleRequest),
  /** Send this back with a change; it fails when the schedule moved in between. */
  base_version: Schema.NullOr(Schema.String),
  can_approve: Schema.Boolean,
});
export type ScholarSchedule = typeof scholarSchedule.Type;

/** Trimmed text, with blank text becoming null. */
const optionalNote = Schema.NullOr(
  Schema.String.check(Schema.isMaxLength(1000, { message: "must be 1000 characters or fewer" })),
).pipe(
  Schema.decodeTo(
    Schema.NullOr(Schema.String),
    SchemaTransformation.transform({
      decode: (text: string | null) => (text?.trim() ? text.trim() : null),
      encode: (text: string | null) => text,
    }),
  ),
);

/** The full new FD and SS lists for the weeks chosen. */
export const scheduleChangeInput = Schema.Struct({
  start_week: campusWeekNumber,
  /** Null means through the end of the semester. */
  end_week: Schema.NullOr(campusWeekNumber),
  reason: Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(1000, { message: "must be 1000 characters or fewer" }),
  ),
  slots: Schema.Array(slot).check(Schema.isMaxLength(40, { message: "can list at most 40 shifts" })),
  base_version: Schema.NullOr(Schema.String),
});
export type ScheduleChangeInput = typeof scheduleChangeInput.Type;

export const scheduleChangeResult = Schema.Struct({ id: Schema.String, status: scheduleStatus });
export type ScheduleChangeResult = typeof scheduleChangeResult.Type;

/** A pending request as an approver reviews it: a diff plus the full new schedule. */
export const scheduleRequest = Schema.Struct({
  id: Schema.String,
  scholar_id: Schema.String,
  scholar_name: Schema.String,
  requested_by_name: Schema.NullOr(Schema.String),
  requested_at: Schema.String,
  kinds: Schema.Array(shiftKind),
  start_week: Schema.Number,
  end_week: Schema.NullOr(Schema.Number),
  reason: Schema.String,
  out_of_date: Schema.Boolean,
  required: requiredMinutes,
  /** In effect at the request's start week, both kinds. */
  before: Schema.Array(slot),
  /** What it becomes at the start week, both kinds. */
  after: Schema.Array(slot),
});
export type ScheduleRequest = typeof scheduleRequest.Type;

export const scheduleRequestList = Schema.Struct({
  /** Oldest first. */
  requests: Schema.Array(scheduleRequest),
});
export type ScheduleRequestList = typeof scheduleRequestList.Type;

const scholarParams = Schema.Struct({ uid: scholarId });
const requestParams = Schema.Struct({ id: scheduleChangeId });

/** A scholar's schedule this semester, its history and any pending request. */
export const getScholarSchedule = endpoint({
  method: "GET",
  path: "/api/scholars/:uid/schedule",
  access: "team_leader",
  params: scholarParams,
  output: scholarSchedule,
});

/** Request a change (team leader), or apply it at once (approver). */
export const submitScheduleChange = endpoint({
  method: "POST",
  path: "/api/scholars/:uid/schedule/changes",
  access: "team_leader",
  params: scholarParams,
  body: scheduleChangeInput,
  output: scheduleChangeResult,
  status: 201,
});

/** Pending requests, for approvers. */
export const listScheduleRequests = endpoint({
  method: "GET",
  path: "/api/schedule-requests",
  access: "team_leader",
  output: scheduleRequestList,
});

export const approveScheduleRequest = endpoint({
  method: "POST",
  path: "/api/schedule-requests/:id/approve",
  access: "team_leader",
  params: requestParams,
  output: scheduleChangeResult,
});

export const rejectScheduleRequest = endpoint({
  method: "POST",
  path: "/api/schedule-requests/:id/reject",
  access: "team_leader",
  params: requestParams,
  body: Schema.Struct({ note: optionalNote }),
  output: scheduleChangeResult,
});

/** Withdraw a pending request. Only the team leader who sent it may. */
export const cancelScheduleRequest = endpoint({
  method: "POST",
  path: "/api/schedule-requests/:id/cancel",
  access: "team_leader",
  params: requestParams,
  output: scheduleChangeResult,
});
