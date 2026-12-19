import { describe, expect, it } from "vitest"
import type { Assignment } from "@css-atlas/shared/contracts/assignments"
import type { Event as CalendarEvent } from "@css-atlas/shared/api/events"
import { buildComingUp, formatEventWhen } from "./coming-up"

const event = (overrides: Partial<CalendarEvent>): CalendarEvent => ({
  id: "e",
  title: "Event",
  startTime: "2026-12-10T23:00:00.000Z",
  endTime: "2026-12-11T01:00:00.000Z",
  allDay: false,
  location: null,
  link: null,
  ...overrides,
})

const assignment = (overrides: Partial<Assignment>): Assignment => ({
  id: "a",
  title: "Assignment",
  form_url: "https://forms.gle/form",
  message: null,
  due_date: "2026-12-08",
  audience_teams: [],
  created_at: "2026-12-01T00:00:00Z",
  is_past_due: false,
  assigned_to_me: true,
  completed: false,
  ...overrides,
})

describe("formatEventWhen", () => {
  it("formats in the program time zone", () => {
    expect(formatEventWhen(event({}))).toBe("Thu, Dec 10 · 6:00 PM – 8:00 PM")
    expect(formatEventWhen(event({ endTime: null }))).toBe("Thu, Dec 10 · 6:00 PM")
    expect(formatEventWhen(event({ startTime: "2026-12-12T05:00:00.000Z", allDay: true }))).toBe("Sat, Dec 12 · All day")
  })
})

describe("buildComingUp", () => {
  it("merges an assignment into the event whose link is its form", () => {
    const items = buildComingUp(
      [event({ id: "panel", title: "Alumni Panel", link: "https://forms.gle/form/" })],
      [assignment({ title: "RSVP for the alumni panel" })],
    )
    expect(items).toEqual([
      expect.objectContaining({ title: "Alumni Panel", href: "https://forms.gle/form", rsvpBy: "Tue, Dec 8" }),
    ])
  })

  it("lists other open assignments by due date, and skips done, past-due, undated and others' ones", () => {
    const items = buildComingUp(
      [event({ id: "late", title: "Later event", startTime: "2026-12-15T15:00:00.000Z", endTime: "2026-12-15T16:00:00.000Z" })],
      [
        assignment({ id: "open", title: "Retreat sign-up", form_url: "https://forms.gle/retreat" }),
        assignment({ id: "done", completed: true }),
        assignment({ id: "late-form", is_past_due: true }),
        assignment({ id: "undated", due_date: null }),
        assignment({ id: "not-mine", assigned_to_me: false }),
      ],
    )
    expect(items.map((item) => [item.title, item.rsvpBy, item.when])).toEqual([
      ["Retreat sign-up", "Tue, Dec 8", null],
      ["Later event", null, "Tue, Dec 15 · 10:00 AM – 11:00 AM"],
    ])
  })
})
