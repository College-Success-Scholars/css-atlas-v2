import { describe, expect, it } from "vitest";
import { parseUpcomingEvents } from "../services/program-calendar.service.js";

/** Shaped like Google Calendar's public basic.ics feed. */
const FEED = [
  "BEGIN:VCALENDAR",
  "PRODID:-//Google Inc//Google Calendar 70.9054//EN",
  "VERSION:2.0",
  "X-WR-TIMEZONE:America/New_York",
  "BEGIN:VTIMEZONE",
  "TZID:America/New_York",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
  // A one-off event with an RSVP form in the description.
  "BEGIN:VEVENT",
  "DTSTART;TZID=America/New_York:20261210T180000",
  "DTEND;TZID=America/New_York:20261210T200000",
  "UID:panel@google.com",
  "SUMMARY:Alumni Panel",
  "LOCATION:Marie Mount Hall 1400",
  "DESCRIPTION:Hear from CSS alumni.\\nRSVP: <a href=\"https://forms.gle/abc123\">https://forms.gle/abc123</a>",
  "STATUS:CONFIRMED",
  "END:VEVENT",
  // An all-day event.
  "BEGIN:VEVENT",
  "DTSTART;VALUE=DATE:20261212",
  "DTEND;VALUE=DATE:20261213",
  "UID:retreat@google.com",
  "SUMMARY:Winter Retreat",
  "END:VEVENT",
  // Weekly workshop, with one occurrence moved and one cancelled.
  "BEGIN:VEVENT",
  "DTSTART;TZID=America/New_York:20261202T170000",
  "DTEND;TZID=America/New_York:20261202T180000",
  "RRULE:FREQ=WEEKLY;BYDAY=WE",
  "EXDATE;TZID=America/New_York:20261216T170000",
  "UID:burnout@google.com",
  "SUMMARY:Burnout Workshop",
  "LOCATION:https://umd.zoom.us/j/123",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "RECURRENCE-ID;TZID=America/New_York:20261209T170000",
  "DTSTART;TZID=America/New_York:20261209T190000",
  "DTEND;TZID=America/New_York:20261209T200000",
  "UID:burnout@google.com",
  "SUMMARY:Burnout Workshop (moved)",
  "END:VEVENT",
  // A cancelled event.
  "BEGIN:VEVENT",
  "DTSTART;TZID=America/New_York:20261211T120000",
  "DTEND;TZID=America/New_York:20261211T130000",
  "UID:cancelled@google.com",
  "SUMMARY:Cancelled Lunch",
  "STATUS:CANCELLED",
  "END:VEVENT",
  // Already over.
  "BEGIN:VEVENT",
  "DTSTART;TZID=America/New_York:20261201T120000",
  "DTEND;TZID=America/New_York:20261201T130000",
  "UID:past@google.com",
  "SUMMARY:Past Event",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

const from = new Date("2026-12-04T23:00:00Z"); // Fri Dec 4, 6 PM Eastern
const to = new Date("2026-12-18T23:00:00Z"); // two weeks later

describe("parseUpcomingEvents", () => {
  const events = parseUpcomingEvents(FEED, from, to);

  it("lists occurrences in the window, soonest first, without cancelled or past ones", () => {
    expect(events.map((event) => [event.title, event.starts_at])).toEqual([
      ["Burnout Workshop (moved)", "2026-12-10T00:00:00.000Z"],
      ["Alumni Panel", "2026-12-10T23:00:00.000Z"],
      ["Winter Retreat", "2026-12-12T05:00:00.000Z"],
    ]);
  });

  it("gives what, where, when and the RSVP link", () => {
    expect(events[1]).toEqual({
      id: "panel@google.com/2026-12-10T23:00:00.000Z",
      title: "Alumni Panel",
      starts_at: "2026-12-10T23:00:00.000Z",
      ends_at: "2026-12-11T01:00:00.000Z",
      all_day: false,
      location: "Marie Mount Hall 1400",
      link: "https://forms.gle/abc123",
    });
  });

  it("marks all-day events and keeps them on the program's calendar day", () => {
    expect(events[2]).toMatchObject({ all_day: true, ends_at: "2026-12-13T05:00:00.000Z", location: null, link: null });
  });

  it("includes an event that started but has not ended", () => {
    const during = parseUpcomingEvents(FEED, new Date("2026-12-10T23:30:00Z"), to);
    expect(during[0]?.title).toBe("Alumni Panel");
  });

  it("finds a link in the location when the description has none", () => {
    const later = parseUpcomingEvents(FEED, new Date("2026-12-17T00:00:00Z"), new Date("2026-12-24T00:00:00Z"));
    expect(later).toEqual([
      expect.objectContaining({ title: "Burnout Workshop", starts_at: "2026-12-23T22:00:00.000Z", link: "https://umd.zoom.us/j/123" }),
    ]);
  });
});
