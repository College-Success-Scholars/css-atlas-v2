/**
 * @file api/events.ts
 * @module shared/api
 *
 * /api/events: program events, read from the program's public Google
 * Calendar, so Atlas and the calendar never disagree. Read-only.
 */
import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { listResponse, pageQuery } from "./list.js";
import { ValidationFailed } from "./problems.js";
import { instant } from "./query.js";

export const Event = Schema.Struct({
  /** Calendar UID plus the occurrence start, unique per occurrence. */
  id: Schema.String,
  title: Schema.String,
  /** RFC 3339. An all-day event starts at midnight, America/New_York. */
  startTime: Schema.String,
  /** RFC 3339, or null when the calendar gives no end. */
  endTime: Schema.NullOr(Schema.String),
  allDay: Schema.Boolean,
  location: Schema.NullOr(Schema.String),
  /** First https link in the event's description (RSVP form, Zoom...), or null. */
  link: Schema.NullOr(Schema.String),
});
export type Event = typeof Event.Type;

/** How far ahead a List looks when `until` is left out. */
export const DEFAULT_EVENT_WINDOW_DAYS = 90;

export const EventsGroup = HttpApiGroup.make("events").add(
  /**
   * Occurrences that overlap [since, until), soonest first. An event already
   * under way at `since` is included. `since` defaults to now and `until` to
   * DEFAULT_EVENT_WINDOW_DAYS after `since`. Cancelled events are left out.
   */
  HttpApiEndpoint.get("list", "/api/events", {
    query: { since: Schema.optionalKey(instant), until: Schema.optionalKey(instant), ...pageQuery },
    success: listResponse(Event),
    error: ValidationFailed,
  }),
);
