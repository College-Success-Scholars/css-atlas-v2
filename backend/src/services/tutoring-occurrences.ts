/**
 * @file tutoring-occurrences.ts
 * @module backend/services
 *
 * Pure derivation of tutoring occurrences. An occurrence is a (session, date)
 * pair and is never stored: a weekly session occurs on every date of its
 * semester with the same ISO weekday, a one-off session on its own date.
 * Cancellations and absences are the only stored exceptions.
 */
import type { Occurrence } from "@css-atlas/shared/contracts/tutoring";
import { addDays, datesBetween, formatDay, formatTimeRange, isoWeekday } from "./tutoring-time.js";

export interface OccurrenceSession {
  id: string;
  tutor_id: string;
  weekday: number | null;
  one_off_date: string | null;
  start_time: string;
  end_time: string;
  location: string;
}

export interface DateRange {
  start_date: string;
  end_date: string;
}

/** Everything an occurrence needs besides its session. Keys of the date maps are `${sessionId}|${date}`. */
export interface OccurrenceContext {
  tutors: ReadonlyMap<string, { name: string; courses: readonly string[] }>;
  scholarsBySession: ReadonlyMap<string, readonly string[]>;
  /** Cancelled dates, with the reason when one was given. */
  cancellations: ReadonlyMap<string, string | null>;
  /** Scholars who said "not coming". */
  absences: ReadonlyMap<string, ReadonlySet<string>>;
}

export const occurrenceKey = (sessionId: string, date: string) => `${sessionId}|${date}`;

/** Dates in [from, to] (clipped to the semester) on which the session occurs. */
export function occurrenceDates(
  session: Pick<OccurrenceSession, "weekday" | "one_off_date">,
  semester: DateRange,
  from: string,
  to: string,
): string[] {
  const start = from > semester.start_date ? from : semester.start_date;
  const end = to < semester.end_date ? to : semester.end_date;
  if (session.one_off_date !== null) {
    return session.one_off_date >= start && session.one_off_date <= end ? [session.one_off_date] : [];
  }
  return datesBetween(start, end).filter((date) => isoWeekday(date) === session.weekday);
}

export function expectedUids(sessionId: string, date: string, context: OccurrenceContext): string[] {
  const absent = context.absences.get(occurrenceKey(sessionId, date));
  return (context.scholarsBySession.get(sessionId) ?? []).filter((uid) => !absent?.has(uid));
}

export function occurrenceOf(session: OccurrenceSession, date: string, context: OccurrenceContext): Occurrence {
  const tutor = context.tutors.get(session.tutor_id);
  const key = occurrenceKey(session.id, date);
  const cancelled = context.cancellations.has(key);
  return {
    session_id: session.id,
    date,
    start_time: session.start_time,
    end_time: session.end_time,
    location: session.location,
    tutor_name: tutor?.name ?? "",
    courses: tutor?.courses ?? [],
    status: cancelled ? "cancelled" : "scheduled",
    cancel_reason: context.cancellations.get(key) ?? null,
    expected_count: expectedUids(session.id, date, context).length,
  };
}

/** All occurrences in [from, to], by date then start time. */
export function occurrencesBetween(
  sessions: readonly OccurrenceSession[],
  semester: DateRange,
  from: string,
  to: string,
  context: OccurrenceContext,
): Occurrence[] {
  return sessions
    .flatMap((session) => occurrenceDates(session, semester, from, to).map((date) => occurrenceOf(session, date, context)))
    .sort((x, y) => x.date.localeCompare(y.date) || x.start_time.localeCompare(y.start_time) || x.tutor_name.localeCompare(y.tutor_name));
}

/** The next `days` days starting today. */
export const windowFrom = (today: string, days: number): [string, string] => [today, addDays(today, days - 1)];

/** Plain text for the daily ELMS announcement. Cancelled occurrences are left out. */
export function buildAnnouncement(date: string, occurrences: readonly Occurrence[]): string {
  const live = occurrences.filter((occurrence) => occurrence.status === "scheduled");
  if (live.length === 0) return `No tutoring today (${formatDay(date)})`;
  const lines = live.map(
    (o) => `• ${formatTimeRange(o.start_time, o.end_time)} — ${o.tutor_name} (${o.courses.join(", ")}) — ${o.location}`,
  );
  return [`Tutoring today (${formatDay(date)})`, ...lines].join("\n");
}
