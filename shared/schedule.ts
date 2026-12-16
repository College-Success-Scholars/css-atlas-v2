/**
 * @file schedule.ts
 * @module shared
 *
 * The one place that knows how schedule changes combine. A scholar's standing
 * front desk (FD) and study session (SS) slots are a log of approved changes,
 * each covering a date range. Frontend and backend both resolve them here.
 *
 * ## Rules
 * - Approved changes apply in `decided_at` order (ties by id); a later one wins.
 * - A change overwrites only its own kinds, only for [start_date, end_date].
 * - When a change with an end date ends, the dates after it fall back to
 *   whatever was in effect before it.
 *
 * ## What does NOT belong here
 * - Database access, HTTP, formatting for display
 *
 * Dates are Eastern "YYYY-MM-DD" strings, so they compare as text. Weeks come
 * from the campus calendar (shared/time.ts), so a week is not always 7 days.
 */
import { easternIsoDate } from "./eastern-time.js";
import { campusWeekToDateRange } from "./time.js";

export const SHIFT_KINDS = ["front_desk", "study_session"] as const;
export type ShiftKind = (typeof SHIFT_KINDS)[number];

/** 0 = Sunday, as in Postgres and Date.getDay(). Times are "HH:MM". */
export type Slot = {
  readonly kind: ShiftKind;
  readonly day_of_week: number;
  readonly start_time: string;
  readonly end_time: string;
};

/** An approved change as the resolver sees it. `slots` hold only this change's kinds. */
export type AppliedChange = {
  readonly id: string;
  readonly kinds: ReadonlyArray<ShiftKind>;
  readonly start_date: string;
  readonly end_date: string | null;
  readonly decided_at: string;
  readonly slots: ReadonlyArray<Slot>;
};

/** Inclusive date range of one kind's schedule. `to` null means open-ended. */
export type Segment = {
  readonly kind: ShiftKind;
  readonly from: string;
  readonly to: string | null;
  readonly change_id: string | null;
  readonly slots: ReadonlyArray<Slot>;
};

export type CampusWeek = { readonly week: number; readonly start_date: string; readonly end_date: string };

export type PreviewStatus = "unchanged" | "changed" | "reverts";

/** Consecutive weeks that look the same to the person reviewing a change. */
export type PreviewRow = {
  readonly from_week: number;
  readonly to_week: number;
  readonly status: PreviewStatus;
  /** Earlier changes this one overwrites for these weeks. */
  readonly replaces: ReadonlyArray<string>;
  /** The weeks have started already, so their minutes are recalculated. */
  readonly past: boolean;
  readonly before: ReadonlyArray<Slot>;
  readonly after: ReadonlyArray<Slot>;
};

export type SlotDiff = {
  readonly removed: ReadonlyArray<Slot>;
  readonly added: ReadonlyArray<Slot>;
  readonly unchanged: ReadonlyArray<Slot>;
};

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year!, month! - 1, day! + days)).toISOString().slice(0, 10);
}

/** Minutes after midnight for "HH:MM" (seconds, if any, are ignored). */
export function clockMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours! * 60 + minutes!;
}

const slotKey = (slot: Slot) => `${slot.kind}|${slot.day_of_week}|${slot.start_time}|${slot.end_time}`;

export function compareSlots(a: Slot, b: Slot): number {
  return (
    SHIFT_KINDS.indexOf(a.kind) - SHIFT_KINDS.indexOf(b.kind) ||
    a.day_of_week - b.day_of_week ||
    a.start_time.localeCompare(b.start_time) ||
    a.end_time.localeCompare(b.end_time)
  );
}

export function sortSlots(slots: ReadonlyArray<Slot>): Slot[] {
  return [...slots].sort(compareSlots);
}

/** Minutes per week the slots of `kind` add up to. */
export function slotMinutes(slots: ReadonlyArray<Slot>, kind: ShiftKind): number {
  return slots
    .filter((slot) => slot.kind === kind)
    .reduce((total, slot) => total + clockMinutes(slot.end_time) - clockMinutes(slot.start_time), 0);
}

export function diffSlots(before: ReadonlyArray<Slot>, after: ReadonlyArray<Slot>): SlotDiff {
  const beforeKeys = new Set(before.map(slotKey));
  const afterKeys = new Set(after.map(slotKey));
  return {
    removed: sortSlots(before.filter((slot) => !afterKeys.has(slotKey(slot)))),
    added: sortSlots(after.filter((slot) => !beforeKeys.has(slotKey(slot)))),
    unchanged: sortSlots(after.filter((slot) => beforeKeys.has(slotKey(slot)))),
  };
}

const sameSlots = (a: ReadonlyArray<Slot>, b: ReadonlyArray<Slot>) => {
  const { removed, added } = diffSlots(a, b);
  return removed.length === 0 && added.length === 0;
};

const byDecision = (a: AppliedChange, b: AppliedChange) =>
  a.decided_at < b.decided_at ? -1 : a.decided_at > b.decided_at ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

const covers = (change: AppliedChange, date: string) =>
  change.start_date <= date && (change.end_date === null || date <= change.end_date);

/**
 * The schedule over time, one run of segments per kind. Dates no change
 * covers have no segment. Adjacent dates won by the same change are one segment.
 */
export function resolveTimeline(changes: ReadonlyArray<AppliedChange>): Segment[] {
  const ordered = [...changes].sort(byDecision);
  const segments: Segment[] = [];

  for (const kind of SHIFT_KINDS) {
    const ofKind = ordered.filter((change) => change.kinds.includes(kind));
    const starts = [...new Set(ofKind.flatMap((c) => (c.end_date === null ? [c.start_date] : [c.start_date, addDays(c.end_date, 1)])))].sort();

    let run: { from: string; winner: AppliedChange | null } | null = null;
    const push = (to: string | null) => {
      if (!run?.winner) return;
      segments.push({
        kind,
        from: run.from,
        to,
        change_id: run.winner.id,
        slots: sortSlots(run.winner.slots.filter((slot) => slot.kind === kind)),
      });
    };

    for (const start of starts) {
      const winner = ofKind.filter((change) => covers(change, start)).at(-1) ?? null;
      if (run && run.winner?.id === winner?.id) continue;
      push(addDays(start, -1));
      run = { from: start, winner };
    }
    push(null);
  }
  return segments;
}

/** The slots of `kind` in effect on `date`. */
export function slotsOn(timeline: ReadonlyArray<Segment>, kind: ShiftKind, date: string): Slot[] {
  const segment = timeline.find((s) => s.kind === kind && s.from <= date && (s.to === null || date <= s.to));
  return segment ? [...segment.slots] : [];
}

/** Both kinds' slots in effect on `date`. */
export function scheduleOn(timeline: ReadonlyArray<Segment>, date: string): Slot[] {
  return SHIFT_KINDS.flatMap((kind) => slotsOn(timeline, kind, date));
}

/** The kinds whose slots in `proposed` differ from those in effect on `startDate`. */
export function changedKinds(
  timeline: ReadonlyArray<Segment>,
  startDate: string,
  proposed: ReadonlyArray<Slot>,
): ShiftKind[] {
  return SHIFT_KINDS.filter((kind) =>
    !sameSlots(
      slotsOn(timeline, kind, startDate),
      proposed.filter((slot) => slot.kind === kind),
    ),
  );
}

/**
 * Campus weeks that overlap a semester, in order. The calendar numbers weeks
 * across the whole year, so a spring semester starts at a high week number.
 */
export function semesterWeeks(semester: { start_date: string; end_date: string }): CampusWeek[] {
  const weeks: CampusWeek[] = [];
  for (let week = 1; week <= 60; week += 1) {
    const range = campusWeekToDateRange(week);
    if (!range) continue;
    const start_date = easternIsoDate(range.startDate);
    if (start_date > semester.end_date) break;
    const end_date = easternIsoDate(range.endDate);
    if (end_date >= semester.start_date) weeks.push({ week, start_date, end_date });
  }
  return weeks;
}

/**
 * A short reason a full schedule cannot be saved, or null. Slots may not
 * overlap, even across kinds: a scholar is in one place at a time.
 */
export function slotsProblem(slots: ReadonlyArray<Slot>): string | null {
  const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
  for (const slot of slots) {
    if (!Number.isInteger(slot.day_of_week) || slot.day_of_week < 0 || slot.day_of_week > 6) return "Pick a day for every shift.";
    if (!clock.test(slot.start_time) || !clock.test(slot.end_time)) return "Enter a start and end time for every shift.";
    if (clockMinutes(slot.end_time) <= clockMinutes(slot.start_time)) return "Each shift must end after it starts.";
  }
  const sorted = [...slots].sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time));
  for (let i = 1; i < sorted.length; i += 1) {
    const previous = sorted[i - 1]!;
    const current = sorted[i]!;
    if (previous.day_of_week === current.day_of_week && current.start_time < previous.end_time) {
      return "Shifts on the same day cannot overlap.";
    }
  }
  return null;
}

/**
 * What `proposed` would do to each week. `today` marks weeks that already
 * started. Before and after are read at each week's first day, which is where
 * changes begin.
 */
export function previewChange(
  timeline: ReadonlyArray<Segment>,
  proposed: AppliedChange,
  weeks: ReadonlyArray<CampusWeek>,
  today: string,
): PreviewRow[] {
  type Week = { week: CampusWeek; status: PreviewStatus; replaces: string[]; before: Slot[]; after: Slot[] };

  const perWeek: Week[] = weeks.map((week) => {
    const before = scheduleOn(timeline, week.start_date);
    const inRange = covers(proposed, week.start_date);
    const after = inRange
      ? sortSlots([...before.filter((slot) => !proposed.kinds.includes(slot.kind)), ...proposed.slots.filter((slot) => proposed.kinds.includes(slot.kind))])
      : before;
    const differs = !sameSlots(before, after);
    const replaces = inRange && differs
      ? [...new Set(timeline.filter((s) => proposed.kinds.includes(s.kind) && s.change_id !== null && s.from <= week.start_date && (s.to === null || week.start_date <= s.to)).map((s) => s.change_id!))]
      : [];
    return { week, status: inRange ? (differs ? "changed" : "unchanged") : "unchanged", replaces, before, after };
  });

  const changedAnywhere = perWeek.some((w) => w.status === "changed");
  if (proposed.end_date !== null && changedAnywhere) {
    for (const w of perWeek) {
      if (w.week.start_date > proposed.end_date) w.status = "reverts";
    }
  }

  const rows: PreviewRow[] = [];
  for (const w of perWeek) {
    const past = w.week.start_date < today;
    const last = rows.at(-1);
    if (last && last.status === w.status && last.past === past && sameSlots(last.before, w.before) && sameSlots(last.after, w.after) && last.replaces.join() === w.replaces.join()) {
      rows[rows.length - 1] = { ...last, to_week: w.week.week };
    } else {
      rows.push({ from_week: w.week.week, to_week: w.week.week, status: w.status, replaces: w.replaces, past, before: w.before, after: w.after });
    }
  }
  return rows;
}
