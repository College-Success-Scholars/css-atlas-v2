import { describe, expect, it } from "vitest";
import { normalizeCourseCode } from "@css-atlas/shared/contracts/tutoring";
import {
  buildCoverage,
  buildMatches,
  coverNeeds,
  overlapWindows,
  type MatchScholar,
  type MatchSession,
  type MatchTutor,
} from "../services/tutoring-matching.js";
import {
  buildAnnouncement,
  occurrenceDates,
  occurrencesBetween,
  occurrenceKey,
  type OccurrenceContext,
  type OccurrenceSession,
} from "../services/tutoring-occurrences.js";
import { formatTimeRange, isoWeekday } from "../services/tutoring-time.js";

const block = (weekday: number, start_time: string, end_time: string) => ({ weekday, start_time, end_time });

const tutor = (id: string, name: string, courses: string[], availability = [block(2, "15:00", "18:00")]): MatchTutor => ({
  id,
  name,
  courses,
  availability,
});

const scholar = (uid: string, courses: string[], availability = [block(2, "16:00", "19:00")]): MatchScholar => ({
  uid,
  name: `Scholar ${uid}`,
  courses,
  availability,
  sessionIds: new Set(),
});

describe("course codes", () => {
  it("normalizes case and spaces", () => {
    expect(normalizeCourseCode("math 140")).toBe("MATH140");
    expect(normalizeCourseCode(" Chem 131 L ")).toBe("CHEM131L");
  });
});

describe("coverNeeds", () => {
  it("is exact when the tutor lists the code", () => {
    expect(coverNeeds(["MATH140"], ["MATH140", "CHEM131"])).toEqual({ match: "exact", courses: ["MATH140"] });
  });

  it("falls back to the department and ranks it as department", () => {
    expect(coverNeeds(["MATH140"], ["MATH141"])).toEqual({ match: "department", courses: ["MATH140"] });
  });

  it("does not cover a different department", () => {
    expect(coverNeeds(["MATH140"], ["CHEM131", "PHYS161"])).toBeNull();
  });

  it("lists exact courses before department ones when a tutor covers both", () => {
    expect(coverNeeds(["MATH141", "MATH140"], ["MATH140"])).toEqual({ match: "exact", courses: ["MATH140", "MATH141"] });
  });
});

describe("overlapWindows", () => {
  it("returns the shared window per weekday and drops overlaps under 60 minutes", () => {
    const tutorBlocks = [block(2, "15:00", "17:30"), block(3, "10:00", "11:00")];
    const scholarBlocks = [block(2, "16:00", "19:00"), block(3, "10:30", "12:00")];
    expect(overlapWindows(tutorBlocks, scholarBlocks)).toEqual([block(2, "16:00", "17:30")]);
  });
});

describe("buildMatches", () => {
  const sessions: MatchSession[] = [
    { id: "fits", tutorId: "t1", weekday: 2, start_time: "16:00", end_time: "17:00", location: "MMH 1101" },
    { id: "sticks-out", tutorId: "t1", weekday: 2, start_time: "18:30", end_time: "19:30", location: "MMH 1101" },
    { id: "wrong-day", tutorId: "t1", weekday: 4, start_time: "16:00", end_time: "17:00", location: "MMH 1101" },
    { id: "dept", tutorId: "t2", weekday: 2, start_time: "17:00", end_time: "18:00", location: "MMH 1102" },
  ];
  const tutors = [
    tutor("t1", "Jane Doe", ["MATH140"]),
    tutor("t2", "Sam Roe", ["MATH141"], [block(2, "16:00", "19:00")]),
    tutor("t3", "Chem Tutor", ["CHEM131"]),
  ];

  it("suggests only sessions that fit inside the scholar's availability, exact first, flagging joined ones", () => {
    const joined: MatchScholar = { ...scholar("s1", ["MATH140"]), sessionIds: new Set(["fits"]) };
    const [match] = buildMatches({ scholars: [joined], tutors, sessions });
    expect(match?.sessions.map((s) => [s.session_id, s.match, s.already_on])).toEqual([
      ["fits", "exact", true],
      ["dept", "department", false],
    ]);
    expect(match?.sessions[0]?.reason).toBe("MATH140 exact · Tue 4:00–5:00 PM");
  });

  it("suggests tutors who overlap at least 60 minutes, exact before department, with the windows", () => {
    const [match] = buildMatches({ scholars: [scholar("s1", ["MATH140"])], tutors, sessions });
    expect(match?.tutors.map((t) => [t.tutor_id, t.match])).toEqual([
      ["t1", "exact"],
      ["t2", "department"],
    ]);
    expect(match?.tutors[0]?.windows).toEqual([block(2, "16:00", "18:00")]);
    expect(match?.tutors[0]?.reason).toBe("MATH140 exact · Tue 4:00–6:00 PM");
    expect(match?.tutors[1]?.reason).toBe("MATH140 via MATH dept · Tue 4:00–7:00 PM");
  });

  it("ranks equal matches by more overlap first", () => {
    const wide = tutor("wide", "Wide Open", ["MATH140"], [block(2, "16:00", "19:00")]);
    const narrow = tutor("narrow", "Narrow", ["MATH140"], [block(2, "16:00", "17:00")]);
    const [match] = buildMatches({ scholars: [scholar("s1", ["MATH140"])], tutors: [narrow, wide], sessions: [] });
    expect(match?.tutors.map((t) => t.tutor_id)).toEqual(["wide", "narrow"]);
  });

  it("skips scholars with no needs and suggests nothing without availability", () => {
    const matches = buildMatches({
      scholars: [scholar("none", []), scholar("free-less", ["MATH140"], [])],
      tutors,
      sessions,
    });
    expect(matches.map((m) => m.scholar_uid)).toEqual(["free-less"]);
    expect(matches[0]?.sessions).toEqual([]);
    expect(matches[0]?.tutors).toEqual([]);
  });
});

describe("buildCoverage", () => {
  it("counts exact and department-only tutors and sorts uncovered courses first", () => {
    const rows = buildCoverage(
      [{ courses: ["MATH140", "PHYS161"] }, { courses: ["MATH140", "CHEM131"] }, { courses: ["CHEM131"] }],
      [{ courses: ["MATH140"] }, { courses: ["MATH241"] }, { courses: ["CHEM131"] }],
    );
    expect(rows).toEqual([
      { course: "PHYS161", scholars_needing: 1, tutors_exact: 0, tutors_department: 0 },
      { course: "CHEM131", scholars_needing: 2, tutors_exact: 1, tutors_department: 0 },
      { course: "MATH140", scholars_needing: 2, tutors_exact: 1, tutors_department: 1 },
    ]);
  });
});

describe("occurrences", () => {
  const semester = { start_date: "2026-08-31", end_date: "2026-12-18" };
  const weekly: OccurrenceSession = {
    id: "w",
    tutor_id: "t1",
    weekday: 5,
    one_off_date: null,
    start_time: "14:00",
    end_time: "15:00",
    location: "MMH 1101",
  };
  const oneOff: OccurrenceSession = { ...weekly, id: "o", weekday: null, one_off_date: "2026-12-08", start_time: "10:00", end_time: "11:00" };
  const context: OccurrenceContext = {
    tutors: new Map([["t1", { name: "Jane Doe", courses: ["MATH140", "MATH141"] }]]),
    scholarsBySession: new Map([["w", ["s1", "s2"]]]),
    cancellations: new Map([[occurrenceKey("w", "2026-12-11"), "Sick"]]),
    absences: new Map([[occurrenceKey("w", "2026-12-05"), new Set(["s1"])]]),
  };

  it("derives weekday and ISO weekdays", () => {
    expect(isoWeekday("2026-12-05")).toBe(6);
    expect(isoWeekday("2026-12-06")).toBe(7);
    expect(isoWeekday("2026-12-07")).toBe(1);
  });

  it("repeats a weekly session on its weekday within the semester and puts a one-off on its date", () => {
    expect(occurrenceDates(weekly, semester, "2026-12-01", "2026-12-31")).toEqual(["2026-12-04", "2026-12-11", "2026-12-18"]);
    expect(occurrenceDates(oneOff, semester, "2026-12-01", "2026-12-31")).toEqual(["2026-12-08"]);
    expect(occurrenceDates(oneOff, semester, "2026-12-09", "2026-12-31")).toEqual([]);
  });

  it("marks cancelled dates and subtracts absences from the expected count", () => {
    const found = occurrencesBetween([weekly], semester, "2026-12-04", "2026-12-11", context);
    expect(found.map((o) => [o.date, o.status, o.cancel_reason, o.expected_count])).toEqual([
      ["2026-12-04", "scheduled", null, 2],
      ["2026-12-11", "cancelled", "Sick", 2],
    ]);
    const absent = occurrencesBetween([{ ...weekly, weekday: 6 }], semester, "2026-12-05", "2026-12-05", context);
    expect(absent[0]?.expected_count).toBe(1);
  });

  it("keeps a session with nobody expected", () => {
    const empty = occurrencesBetween([{ ...weekly, id: "e" }], semester, "2026-12-04", "2026-12-04", context);
    expect(empty[0]?.expected_count).toBe(0);
    expect(empty[0]?.status).toBe("scheduled");
  });

  it("writes the announcement without cancelled sessions, in time order", () => {
    const sessions = [
      weekly,
      { ...weekly, id: "late", start_time: "16:00", end_time: "17:00", location: "MMH 1102" },
      { ...weekly, id: "gone", start_time: "11:30", end_time: "12:30" },
    ];
    const withCancel: OccurrenceContext = { ...context, cancellations: new Map([[occurrenceKey("gone", "2026-12-04"), null]]) };
    const today = occurrencesBetween(sessions, semester, "2026-12-04", "2026-12-04", withCancel);
    expect(buildAnnouncement("2026-12-04", today)).toBe(
      [
        "Tutoring today (Fri Dec 4)",
        "• 2:00–3:00 PM — Jane Doe (MATH140, MATH141) — MMH 1101",
        "• 4:00–5:00 PM — Jane Doe (MATH140, MATH141) — MMH 1102",
      ].join("\n"),
    );
  });

  it("says so when nothing is on", () => {
    expect(buildAnnouncement("2026-12-05", [])).toBe("No tutoring today (Sat Dec 5)");
  });

  it("formats ranges across noon", () => {
    expect(formatTimeRange("11:30", "12:30")).toBe("11:30 AM–12:30 PM");
    expect(formatTimeRange("09:00", "10:30")).toBe("9:00–10:30 AM");
  });
});
