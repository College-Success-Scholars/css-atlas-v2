/**
 * @file program-calendar.service.ts
 * @module backend/services
 *
 * Program events from the program's public Google Calendar, served as
 * /api/events (@css-atlas/shared/api/events). The calendar is the single
 * source of truth: Atlas reads its public iCal feed and stores nothing.
 *
 * ## Responsibilities
 * - Fetch the public iCal feed, cached for a few minutes
 * - Expand recurring events and pick the occurrences in a time window
 *
 * ## What does NOT belong here
 * - Assignments (assignment.service.ts); the frontend merges the two lists
 */
import { Effect } from "effect";
import ICAL from "ical.js";
import { ONE_DAY_MS, parseEasternDate } from "@css-atlas/shared/eastern-time";
import { DEFAULT_EVENT_WINDOW_DAYS, type Event } from "@css-atlas/shared/api/events";
import { pageOf, type Page, type PageRequest } from "@css-atlas/shared/api/list";
import { ValidationFailed } from "@css-atlas/shared/api/problems";
import { CurrentCaller } from "../context/current-caller.js";

/** The program's public Google Calendar ("Calendar ID" in its Google Calendar settings). */
export const PROGRAM_CALENDAR_ID = "c_7638332b1a80824348f9f0926de7106c99b432744f82a313d9b62e3ae2e5cdd0@group.calendar.google.com";

const FEED_URL = `https://calendar.google.com/calendar/ical/${encodeURIComponent(PROGRAM_CALENDAR_ID)}/public/basic.ics`;
const CACHE_MS = 5 * 60 * 1000;
/** Stops a rule with no end from looping forever. */
const MAX_OCCURRENCES_PER_EVENT = 5000;

const URL_PATTERN = /https:\/\/[^\s"'<>]+/;

function firstLink(...texts: readonly (string | null | undefined)[]): string | null {
  for (const text of texts) {
    const match = text?.match(URL_PATTERN);
    if (match) return match[0].replace(/[).,;]+$/, "");
  }
  return null;
}

/** Trimmed text, with blank text becoming null. */
function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** All-day dates are calendar days in the program's time zone, not the server's. */
function toInstant(time: ICAL.Time): Date {
  if (!time.isDate) return time.toJSDate();
  const day = `${time.year}-${String(time.month).padStart(2, "0")}-${String(time.day).padStart(2, "0")}`;
  return parseEasternDate(day);
}

/**
 * Occurrences that have not ended by `from` and start before `to`, soonest
 * first. Cancelled events and cancelled occurrences are left out.
 */
export function parseEvents(ics: string, from: Date, to: Date): Event[] {
  const calendar = new ICAL.Component(ICAL.parse(ics));
  for (const timezone of calendar.getAllSubcomponents("vtimezone")) {
    ICAL.TimezoneService.register(timezone);
  }

  const vevents = calendar.getAllSubcomponents("vevent").map((component) => new ICAL.Event(component));
  const exceptionsByUid = new Map<string, ICAL.Event[]>();
  for (const event of vevents) {
    if (!event.isRecurrenceException()) continue;
    exceptionsByUid.set(event.uid, [...(exceptionsByUid.get(event.uid) ?? []), event]);
  }

  const events: Event[] = [];
  const add = (item: ICAL.Event, start: ICAL.Time, end: ICAL.Time | null) => {
    if (item.component.getFirstPropertyValue("status") === "CANCELLED") return;
    const startsAt = toInstant(start);
    const endsAt = end ? toInstant(end) : null;
    if (startsAt >= to || (endsAt ?? startsAt) <= from) return;
    events.push({
      id: `${item.uid}/${startsAt.toISOString()}`,
      title: textOrNull(item.summary) ?? "Untitled event",
      startTime: startsAt.toISOString(),
      endTime: endsAt ? endsAt.toISOString() : null,
      allDay: start.isDate,
      location: textOrNull(item.location),
      link: firstLink(item.description, item.location),
    });
  };

  for (const event of vevents) {
    if (event.isRecurrenceException()) continue;
    if (!event.isRecurring()) {
      add(event, event.startDate, event.endDate ?? null);
      continue;
    }
    for (const exception of exceptionsByUid.get(event.uid) ?? []) event.relateException(exception);
    const occurrences = event.iterator();
    for (let count = 0; count < MAX_OCCURRENCES_PER_EVENT; count++) {
      const next = occurrences.next();
      if (!next) break;
      const details = event.getOccurrenceDetails(next);
      if (toInstant(details.startDate) >= to) break;
      add(details.item, details.startDate, details.endDate ?? null);
    }
  }

  return events.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

let cachedFeed: { fetchedAt: number; ics: string } | null = null;

/** The feed, refetched at most every few minutes. Keeps the last good copy if Google fails. */
const readFeed = (asOf: Date): Effect.Effect<string | null> =>
  Effect.promise(async () => {
    if (cachedFeed && asOf.getTime() - cachedFeed.fetchedAt < CACHE_MS) return cachedFeed.ics;
    const ics = await fetch(FEED_URL)
      .then((response) => (response.ok ? response.text() : null))
      .catch(() => null);
    if (ics) cachedFeed = { fetchedAt: asOf.getTime(), ics };
    return cachedFeed?.ics ?? null;
  });

/**
 * Events overlapping [since, until), soonest first. `since` defaults to the
 * request time and `until` to DEFAULT_EVENT_WINDOW_DAYS later. Empty if the
 * calendar can't be read.
 */
export const listEvents = (
  request: PageRequest & { readonly since?: Date; readonly until?: Date },
): Effect.Effect<Page<Event>, ValidationFailed, CurrentCaller> =>
  Effect.gen(function* () {
    const { asOf } = yield* CurrentCaller;
    const since = request.since ?? asOf;
    const until = request.until ?? new Date(since.getTime() + DEFAULT_EVENT_WINDOW_DAYS * ONE_DAY_MS);
    if (since >= until) {
      return yield* new ValidationFailed({
        detail: "since must be before until.",
        errors: [{ path: ["query", "until"], message: "must be after since" }],
      });
    }
    const ics = yield* readFeed(asOf);
    return yield* pageOf(ics ? parseEvents(ics, since, until) : [], request);
  });
