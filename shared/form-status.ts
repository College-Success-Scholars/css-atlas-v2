/**
 * @file form-status.ts
 * @module shared
 *
 * The one place that knows when each required form is due and what state a
 * team leader's or scholar's submissions are in.
 *
 *   WAHF   due Thursday 11:59:59.999 PM (Eastern) of its campus week
 *   WPL    due Friday 5:00 PM (Eastern)
 *   MCF    due Friday 5:00 PM (Eastern), one per assigned mentee
 */
import {
  addEasternCalendarDays,
  campusWeekToDateRange,
  dateToCampusWeek,
  getEasternDayOfWeek,
  ONE_DAY_MS,
  WEEKS_IGNORE_FORMS,
} from "./time.js";

export type RequiredForm = "WAHF" | "WPL" | "MCF";

/** The normalized state of a required form for one campus week. "incomplete" only arises for MCF. */
export type FormStatus = "on-time" | "late" | "incomplete" | "missing";

const HOUR_MS = 60 * 60 * 1000;

/** Offset of each form's deadline from the start (Monday 12:00 AM Eastern) of its campus week. */
const DUE_AFTER_WEEK_START: Record<RequiredForm, number> = {
  WAHF: 4 * ONE_DAY_MS - 1,
  WPL: 4 * ONE_DAY_MS + 17 * HOUR_MS,
  MCF: 4 * ONE_DAY_MS + 17 * HOUR_MS,
};

/** Whether forms are owed in campus week `weekNum` (false only for WEEKS_IGNORE_FORMS). */
export function formsDueInWeek(weekNum: number): boolean {
  return !WEEKS_IGNORE_FORMS.includes(weekNum);
}

/**
 * When `form` is due for campus week `weekNum`, or null if no forms are due
 * that week. Deadlines count from the week's first Monday: winter break is one
 * long week that starts on a Saturday, and its forms are due that next Thursday/Friday.
 */
export function formDeadline(form: RequiredForm, weekNum: number): Date | null {
  if (!formsDueInWeek(weekNum)) return null;
  const range = campusWeekToDateRange(weekNum);
  if (!range) return null;
  const daysToMonday = (8 - getEasternDayOfWeek(range.startDate)) % 7;
  const monday = addEasternCalendarDays(range.startDate, daysToMonday);
  return new Date(monday.getTime() + DUE_AFTER_WEEK_START[form]);
}

/**
 * Whether a submission made at `submittedAt` is late: after the deadline of
 * campus week `weekNum` when given, otherwise of the week it was submitted in.
 * A submission outside the campus calendar is never late.
 */
export function isLate(form: RequiredForm, submittedAt: string | Date, weekNum?: number): boolean {
  const submitted = typeof submittedAt === "string" ? new Date(submittedAt) : submittedAt;
  const week = weekNum ?? dateToCampusWeek(submitted);
  const deadline = week == null ? null : formDeadline(form, week);
  return deadline != null && submitted.getTime() > deadline.getTime();
}

/**
 * The state of a form owed `required` times (1 for WAHF and WPL, one per
 * mentee for MCF) given how many arrived and whether any arrived late.
 */
export function formStatus(submissions: { required: number; completed: number; late: boolean }): FormStatus {
  const { required, completed, late } = submissions;
  if (required <= 0) return "on-time";
  if (completed <= 0) return "missing";
  if (completed < required) return "incomplete";
  return late ? "late" : "on-time";
}
