import { describe, expect, it } from "vitest";
import {
  changedKinds,
  diffSlots,
  previewChange,
  resolveTimeline,
  semesterWeeks,
  slotMinutes,
  slotsOn,
  slotsProblem,
  type AppliedChange,
  type CampusWeek,
  type Slot,
} from "./schedule.js";

const fd = (day_of_week: number, start_time: string, end_time: string): Slot => ({ kind: "front_desk", day_of_week, start_time, end_time });
const ss = (day_of_week: number, start_time: string, end_time: string): Slot => ({ kind: "study_session", day_of_week, start_time, end_time });

const MON_3_4 = fd(1, "15:00", "16:00");
const MON_4_5 = fd(1, "16:00", "17:00");
const TUE_3_4 = fd(2, "15:00", "16:00");
const WED_10_12 = ss(3, "10:00", "12:00");

const change = (id: string, over: Partial<AppliedChange>): AppliedChange => ({
  id,
  kinds: ["front_desk", "study_session"],
  start_date: "2026-08-31",
  end_date: null,
  decided_at: "2026-08-20T00:00:00Z",
  slots: [],
  ...over,
});

/** Weeks 1-8 starting 2026-08-31, seven days each. */
const weeks: CampusWeek[] = Array.from({ length: 8 }, (_, i) => {
  const start = new Date(Date.UTC(2026, 7, 31 + i * 7));
  const end = new Date(Date.UTC(2026, 7, 31 + i * 7 + 6));
  return { week: i + 1, start_date: start.toISOString().slice(0, 10), end_date: end.toISOString().slice(0, 10) };
});
const weekStart = (week: number) => weeks[week - 1]!.start_date;
const weekEnd = (week: number) => weeks[week - 1]!.end_date;

const base = change("import", { slots: [MON_3_4, WED_10_12] });

describe("resolveTimeline", () => {
  it("returns one open segment per kind for a single change", () => {
    expect(resolveTimeline([base])).toEqual([
      { kind: "front_desk", from: "2026-08-31", to: null, change_id: "import", slots: [MON_3_4] },
      { kind: "study_session", from: "2026-08-31", to: null, change_id: "import", slots: [WED_10_12] },
    ]);
  });

  it("lets the newest approved change win for the weeks it covers, whatever order they arrive in", () => {
    const newer = change("newer", { kinds: ["front_desk"], start_date: weekStart(3), decided_at: "2026-09-01T00:00:00Z", slots: [MON_4_5] });
    for (const input of [[base, newer], [newer, base]]) {
      const timeline = resolveTimeline(input);
      expect(slotsOn(timeline, "front_desk", weekStart(2))).toEqual([MON_3_4]);
      expect(slotsOn(timeline, "front_desk", weekStart(3))).toEqual([MON_4_5]);
      expect(slotsOn(timeline, "front_desk", weekEnd(8))).toEqual([MON_4_5]);
    }
  });

  it("goes by decided_at, not by start week: a later decision over an earlier week wins", () => {
    const late = change("late", { kinds: ["front_desk"], start_date: weekStart(2), decided_at: "2026-09-10T00:00:00Z", slots: [TUE_3_4] });
    const early = change("early", { kinds: ["front_desk"], start_date: weekStart(4), decided_at: "2026-09-05T00:00:00Z", slots: [MON_4_5] });
    const timeline = resolveTimeline([base, late, early]);
    expect(slotsOn(timeline, "front_desk", weekStart(3))).toEqual([TUE_3_4]);
    expect(slotsOn(timeline, "front_desk", weekStart(5))).toEqual([TUE_3_4]);
  });

  it("falls back to what was in effect before when a change with an end date ends", () => {
    const temporary = change("temp", { kinds: ["front_desk"], start_date: weekStart(3), end_date: weekEnd(4), decided_at: "2026-09-01T00:00:00Z", slots: [TUE_3_4] });
    const timeline = resolveTimeline([base, temporary]);
    expect(slotsOn(timeline, "front_desk", weekEnd(2))).toEqual([MON_3_4]);
    expect(slotsOn(timeline, "front_desk", weekStart(3))).toEqual([TUE_3_4]);
    expect(slotsOn(timeline, "front_desk", weekEnd(4))).toEqual([TUE_3_4]);
    expect(slotsOn(timeline, "front_desk", weekStart(5))).toEqual([MON_3_4]);
  });

  it("falls back to an older change, not the import, when a newer window sits inside an older one", () => {
    const older = change("older", { kinds: ["front_desk"], start_date: weekStart(2), decided_at: "2026-09-01T00:00:00Z", slots: [MON_4_5] });
    const window = change("window", { kinds: ["front_desk"], start_date: weekStart(4), end_date: weekEnd(5), decided_at: "2026-09-02T00:00:00Z", slots: [TUE_3_4] });
    const timeline = resolveTimeline([base, older, window]);
    expect(slotsOn(timeline, "front_desk", weekStart(6))).toEqual([MON_4_5]);
  });

  it("overwrites only the kinds a change lists", () => {
    const fdOnly = change("fd-only", { kinds: ["front_desk"], start_date: weekStart(2), decided_at: "2026-09-01T00:00:00Z", slots: [TUE_3_4] });
    const timeline = resolveTimeline([base, fdOnly]);
    expect(slotsOn(timeline, "study_session", weekStart(5))).toEqual([WED_10_12]);
  });

  it("lets a kind be cleared: a listed kind with no slots means no shifts", () => {
    const clear = change("clear", { kinds: ["study_session"], start_date: weekStart(2), decided_at: "2026-09-01T00:00:00Z", slots: [] });
    const timeline = resolveTimeline([base, clear]);
    expect(slotsOn(timeline, "study_session", weekStart(1))).toEqual([WED_10_12]);
    expect(slotsOn(timeline, "study_session", weekStart(2))).toEqual([]);
  });

  it("has no slots on dates before any change starts", () => {
    expect(slotsOn(resolveTimeline([base]), "front_desk", "2026-08-01")).toEqual([]);
  });

  it("breaks decided_at ties by id so the result is stable", () => {
    const a = change("a", { kinds: ["front_desk"], decided_at: "2026-09-01T00:00:00Z", slots: [MON_3_4] });
    const b = change("b", { kinds: ["front_desk"], decided_at: "2026-09-01T00:00:00Z", slots: [MON_4_5] });
    expect(slotsOn(resolveTimeline([a, b]), "front_desk", weekStart(1))).toEqual([MON_4_5]);
    expect(slotsOn(resolveTimeline([b, a]), "front_desk", weekStart(1))).toEqual([MON_4_5]);
  });
});

describe("slot helpers", () => {
  it("adds minutes for one kind", () => {
    expect(slotMinutes([MON_3_4, TUE_3_4, WED_10_12], "front_desk")).toBe(120);
    expect(slotMinutes([MON_3_4, WED_10_12], "study_session")).toBe(120);
  });

  it("diffs into removed, added and unchanged", () => {
    expect(diffSlots([MON_3_4, TUE_3_4], [MON_4_5, TUE_3_4])).toEqual({ removed: [MON_3_4], added: [MON_4_5], unchanged: [TUE_3_4] });
  });

  it("finds the kinds a proposed schedule changes", () => {
    const timeline = resolveTimeline([base]);
    expect(changedKinds(timeline, weekStart(2), [MON_3_4, WED_10_12])).toEqual([]);
    expect(changedKinds(timeline, weekStart(2), [MON_4_5, WED_10_12])).toEqual(["front_desk"]);
    expect(changedKinds(timeline, weekStart(2), [MON_3_4])).toEqual(["study_session"]);
  });

  it("rejects overlapping, backwards and malformed shifts", () => {
    expect(slotsProblem([MON_3_4, fd(1, "15:30", "16:30")])).toMatch(/overlap/);
    expect(slotsProblem([MON_3_4, ss(1, "15:30", "16:30")])).toMatch(/overlap/);
    expect(slotsProblem([fd(1, "16:00", "15:00")])).toMatch(/end after/);
    expect(slotsProblem([fd(1, "9:00", "10:00")])).toMatch(/start and end/);
    expect(slotsProblem([MON_3_4, MON_4_5, TUE_3_4])).toBeNull();
  });
});

describe("semesterWeeks", () => {
  it("lists the campus weeks that overlap a fall semester, ending before winter break", () => {
    const list = semesterWeeks({ start_date: "2026-08-31", end_date: "2026-12-11" });
    expect(list[0]).toEqual({ week: 1, start_date: "2026-08-31", end_date: "2026-09-06" });
    expect(list.at(-1)).toEqual({ week: 15, start_date: "2026-12-07", end_date: "2026-12-13" });
    expect(list).toHaveLength(15);
  });
});

describe("previewChange", () => {
  const timeline = resolveTimeline([base]);
  const proposal = (over: Partial<AppliedChange>): AppliedChange =>
    change("proposed", { kinds: ["front_desk"], start_date: weekStart(5), decided_at: "2026-10-01T00:00:00Z", slots: [MON_4_5], ...over });

  it("groups consecutive weeks: unchanged before the start, changed from it onward", () => {
    const rows = previewChange(timeline, proposal({}), weeks, weekStart(1));
    expect(rows.map((r) => [r.from_week, r.to_week, r.status])).toEqual([
      [1, 4, "unchanged"],
      [5, 8, "changed"],
    ]);
    expect(rows[1]).toMatchObject({ before: [MON_3_4, WED_10_12], after: [MON_4_5, WED_10_12], replaces: ["import"] });
  });

  it("shows a temporary change reverting after its end week", () => {
    const rows = previewChange(timeline, proposal({ start_date: weekStart(3), end_date: weekEnd(4) }), weeks, weekStart(1));
    expect(rows.map((r) => [r.from_week, r.to_week, r.status])).toEqual([
      [1, 2, "unchanged"],
      [3, 4, "changed"],
      [5, 8, "reverts"],
    ]);
    expect(rows[2]!.after).toEqual([MON_3_4, WED_10_12]);
  });

  it("splits rows where the schedule already in effect differs, and names what it replaces", () => {
    const earlier = change("earlier", { kinds: ["front_desk"], start_date: weekStart(6), decided_at: "2026-09-20T00:00:00Z", slots: [TUE_3_4] });
    const rows = previewChange(resolveTimeline([base, earlier]), proposal({ slots: [MON_4_5] }), weeks, weekStart(1));
    expect(rows.map((r) => [r.from_week, r.to_week, r.status, r.replaces])).toEqual([
      [1, 4, "unchanged", []],
      [5, 5, "changed", ["import"]],
      [6, 8, "changed", ["earlier"]],
    ]);
  });

  it("marks weeks that already started as past", () => {
    const rows = previewChange(timeline, proposal({ start_date: weekStart(2) }), weeks, weekStart(4));
    expect(rows.map((r) => [r.from_week, r.to_week, r.status, r.past])).toEqual([
      [1, 1, "unchanged", true],
      [2, 3, "changed", true],
      [4, 8, "changed", false],
    ]);
  });

  it("calls a change that matches the schedule unchanged, and does not claim a revert", () => {
    const rows = previewChange(timeline, proposal({ slots: [MON_3_4], end_date: weekEnd(6) }), weeks, weekStart(1));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ from_week: 1, to_week: 8, status: "unchanged" });
  });
});
