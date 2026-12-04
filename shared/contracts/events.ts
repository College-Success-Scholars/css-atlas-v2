/**
 * @file contracts/events.ts
 * @module shared/contracts
 *
 * Contract for /api/events — upcoming program events, read from the program's
 * public Google Calendar so Atlas and the calendar never disagree. Shown in the
 * "Coming up" list on the home page and on the Events page.
 */
import { endpoint, Schema, wholeNumber } from "../contract.js";

export const upcomingEvent = Schema.Struct({
  /** Calendar UID plus the occurrence start, unique per occurrence. */
  id: Schema.String,
  title: Schema.String,
  /** ISO instant. An all-day event starts at midnight, America/New_York. */
  starts_at: Schema.String,
  /** ISO instant, or null when the calendar gives no end. */
  ends_at: Schema.NullOr(Schema.String),
  all_day: Schema.Boolean,
  location: Schema.NullOr(Schema.String),
  /** First https link in the event's description (RSVP form, Zoom...), or null. */
  link: Schema.NullOr(Schema.String),
});
export type UpcomingEvent = typeof upcomingEvent.Type;

/** Events that have not ended yet and start within the next `days` days, soonest first. */
export const listUpcomingEvents = endpoint({
  method: "GET",
  path: "/api/events/upcoming",
  access: "authenticated",
  query: Schema.Struct({ days: wholeNumber(1, "must be at least 1 day").check(Schema.isLessThanOrEqualTo(120, { message: "must be 120 days or fewer" })) }),
  output: Schema.Struct({
    events: Schema.Array(upcomingEvent),
    /** ISO instant: the end of the window, so callers can cut other lists at the same point. */
    until: Schema.String,
  }),
});
