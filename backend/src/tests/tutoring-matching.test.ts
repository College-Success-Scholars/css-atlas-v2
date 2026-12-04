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
import { formatTimeRange } from "../services/tutoring-time.js";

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
    { id: "fits", tutorId: "t1", weekday: 2, start_time: "16:00", end_time: "17:00" },
    { id: "sticks-out", tutorId: "t1", weekday: 2, start_time: "18:30", end_time: "19:30" },
    { id: "wrong-day", tutorId: "t1", weekday: 4, start_time: "16:00", end_time: "17:00" },
    { id: "dept", tutorId: "t2", weekday: 2, start_time: "17:00", end_time: "18:00" },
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

describe("formatTimeRange", () => {
  it("formats ranges across noon", () => {
    expect(formatTimeRange("11:30", "12:30")).toBe("11:30 AM–12:30 PM");
    expect(formatTimeRange("09:00", "10:30")).toBe("9:00–10:30 AM");
  });
});
