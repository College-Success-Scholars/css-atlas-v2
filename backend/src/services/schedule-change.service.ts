/**
 * @file schedule-change.service.ts
 * @module backend/services
 *
 * Scholar schedule changes. A team leader requests a change to a scholar's
 * standing FD/SS slots for a range of campus weeks; an approver approves or
 * rejects it, or saves a change directly. Contract:
 * @css-atlas/shared/contracts/schedules. How changes combine is
 * @css-atlas/shared/schedule.
 *
 * ## Responsibilities
 * - Read a scholar's schedule, history and pending request
 * - Validate and record a request (team leader) or direct change (approver)
 * - Approve, reject and cancel requests
 *
 * ## What does NOT belong here
 * - Queries (schedule-store.ts) and the reader-facing shift rows (schedule.service.ts)
 */
import { Effect } from "effect";
import { canApproveScheduleChanges } from "@css-atlas/shared/auth";
import { easternIsoDate } from "@css-atlas/shared/eastern-time";
import type {
  PendingScheduleRequest,
  ScheduleChange,
  ScheduleChangeInput,
  ScheduleChangeResult,
  ScheduleRequest,
  ScheduleRequestList,
  ScholarSchedule,
} from "@css-atlas/shared/contracts/schedules";
import {
  changedKinds,
  diffSlots,
  resolveTimeline,
  scheduleOn,
  semesterWeeks,
  slotMinutes,
  slotsOn,
  slotsProblem,
  sortSlots,
  type CampusWeek,
  type ShiftKind,
} from "@css-atlas/shared/schedule";
import { CurrentCaller } from "../context/current-caller.js";
import type { ChangeRecord, ScholarRecord, SemesterRecord } from "../models/schedule-change.model.js";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../utils/domain-error.js";
import { toAppliedChange } from "./schedule.service.js";
import * as store from "./schedule-store.js";

const KIND_LABEL: Record<ShiftKind, string> = { front_desk: "Front desk", study_session: "Study session" };

const requiredMinutes = (scholar: ScholarRecord) => ({ front_desk: scholar.fd_required, study_session: scholar.ss_required });

const latest = (changes: ReadonlyArray<ChangeRecord>): string | null =>
  changes.reduce<string | null>((newest, change) => (change.decided_at !== null && (newest === null || change.decided_at > newest) ? change.decided_at : newest), null);

/** Approved changes for one scholar and semester, in the shape the resolver takes. */
const timelineOf = (approved: ReadonlyArray<ChangeRecord>) => resolveTimeline(approved.map(toAppliedChange));

/** A change was approved after this request was submitted. */
const isOutOfDate = (request: ChangeRecord, approved: ReadonlyArray<ChangeRecord>): boolean =>
  approved.some((change) => change.decided_at !== null && change.decided_at > request.requested_at);

/** What `change` does to the schedule that was in effect at its start, for the kinds it sets. */
function diffAgainstEffective(change: ChangeRecord, approved: ReadonlyArray<ChangeRecord>) {
  const upTo = change.decided_at;
  const decidedBefore = (other: ChangeRecord) => {
    const at = other.decided_at ?? "";
    return upTo === null || (change.status === "approved" ? at < upTo : at <= upTo);
  };
  const timeline = timelineOf(approved.filter((other) => other.id !== change.id && decidedBefore(other)));
  const before = change.kinds.flatMap((kind) => slotsOn(timeline, kind, change.start_date));
  const { removed, added } = diffSlots(before, change.slots);
  return { removed, added };
}

function describe(change: ChangeRecord, approved: ReadonlyArray<ChangeRecord>, names: ReadonlyMap<string, string>): ScheduleChange {
  return {
    id: change.id,
    status: change.status,
    direct: change.direct,
    imported: change.requested_by === null,
    kinds: change.kinds,
    start_week: change.start_week,
    end_week: change.end_week,
    reason: change.reason,
    decision_note: change.decision_note,
    requested_by_name: change.requested_by ? (names.get(change.requested_by) ?? "Unknown") : null,
    decided_by_name: change.decided_by ? (names.get(change.decided_by) ?? "Unknown") : null,
    requested_at: change.requested_at,
    decided_at: change.decided_at,
    ...diffAgainstEffective(change, approved),
  };
}

const requireApprover = Effect.gen(function* () {
  const { profile } = yield* CurrentCaller;
  if (!canApproveScheduleChanges(profile)) {
    return yield* new ForbiddenError({ reason: "Only approvers can do this" });
  }
});

const loadSemester = Effect.gen(function* () {
  const semester = yield* Effect.promise(() => store.getActiveSemester());
  if (!semester) return yield* new NotFoundError({ resource: "Active semester" });
  return semester;
});

const loadScholar = (uid: string) =>
  Effect.gen(function* () {
    const scholar = (yield* Effect.promise(() => store.getScholars([uid]))).get(uid);
    if (!scholar) return yield* new NotFoundError({ resource: "Scholar", id: uid });
    return scholar;
  });

/** The semester week containing today, or the nearest one when today is outside the semester. */
function currentWeek(weeks: ReadonlyArray<CampusWeek>, today: string): number {
  const first = weeks[0];
  const last = weeks.at(-1);
  if (!first || !last) return 1;
  if (today < first.start_date) return first.week;
  if (today > last.end_date) return last.week;
  return weeks.find((week) => week.start_date <= today && today <= week.end_date)?.week ?? last.week;
}

export const getScholarSchedule = (uid: string): Effect.Effect<ScholarSchedule, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { profile, userId, asOf } = yield* CurrentCaller;
    const semester = yield* loadSemester;
    const scholar = yield* loadScholar(uid);
    const changes = yield* Effect.promise(() => store.getChangesForScholar(uid, semester.id));
    const approved = changes.filter((change) => change.status === "approved");
    const names = yield* Effect.promise(() =>
      store.getProfileNames(changes.flatMap((change) => [change.requested_by, change.decided_by].filter((id): id is string => id !== null))),
    );

    const weeks = semesterWeeks(semester);
    const today = easternIsoDate(asOf);
    const history = [...changes]
      .sort((a, b) => (a.requested_at < b.requested_at ? 1 : a.requested_at > b.requested_at ? -1 : a.id < b.id ? 1 : -1))
      .map((change) => describe(change, approved, names));
    const pendingChange = changes.find((change) => change.status === "pending");
    const pending: PendingScheduleRequest | null = pendingChange
      ? {
          ...describe(pendingChange, approved, names),
          out_of_date: isOutOfDate(pendingChange, approved),
          is_mine: pendingChange.requested_by === userId,
        }
      : null;

    return {
      scholar_id: scholar.uid,
      scholar_name: scholar.name,
      required: requiredMinutes(scholar),
      semester,
      weeks,
      today,
      current_week: currentWeek(weeks, today),
      applied: approved.map(toAppliedChange),
      history,
      pending,
      base_version: latest(approved),
      can_approve: canApproveScheduleChanges(profile),
    };
  });

export const submitScheduleChange = (
  uid: string,
  input: ScheduleChangeInput,
): Effect.Effect<ScheduleChangeResult, ValidationError | NotFoundError | ConflictError, CurrentCaller> =>
  Effect.gen(function* () {
    const { profile, userId, asOf } = yield* CurrentCaller;
    const direct = canApproveScheduleChanges(profile);
    const semester: SemesterRecord = yield* loadSemester;
    const scholar = yield* loadScholar(uid);

    const weeks = semesterWeeks(semester);
    const startWeek = weeks.find((week) => week.week === input.start_week);
    if (!startWeek) return yield* new ValidationError({ field: "start_week", message: "is not a week of this semester" });
    const endWeek = input.end_week === null ? null : (weeks.find((week) => week.week === input.end_week) ?? null);
    if (input.end_week !== null && !endWeek) return yield* new ValidationError({ field: "end_week", message: "is not a week of this semester" });
    if (input.end_week !== null && input.end_week < input.start_week) {
      return yield* new ValidationError({ field: "end_week", message: "must not be before the starting week" });
    }

    const problem = slotsProblem(input.slots);
    if (problem) return yield* new ValidationError({ field: "slots", message: problem });

    const changes = yield* Effect.promise(() => store.getChangesForScholar(uid, semester.id));
    const approved = changes.filter((change) => change.status === "approved");
    const baseVersion = latest(approved);
    if ((input.base_version ?? null) !== baseVersion) {
      return yield* new ConflictError({ message: "The schedule changed; reload" });
    }

    const kinds = changedKinds(timelineOf(approved), startWeek.start_date, input.slots);
    if (kinds.length === 0) {
      return yield* new ValidationError({ field: "slots", message: "This is the schedule already in effect that week" });
    }

    if (!direct) {
      const required = requiredMinutes(scholar);
      for (const kind of kinds) {
        const total = slotMinutes(input.slots, kind);
        if (total !== required[kind]) {
          return yield* new ValidationError({
            field: "slots",
            message: `${KIND_LABEL[kind]} must total ${required[kind]} min/week; this schedule is ${total}`,
          });
        }
      }
    }

    const now = asOf.toISOString();
    const inserted = yield* Effect.promise(() =>
      store.insertChange({
        scholar_id: uid,
        semester_id: semester.id,
        start_week: input.start_week,
        end_week: input.end_week,
        start_date: startWeek.start_date,
        end_date: endWeek?.end_date ?? null,
        kinds,
        reason: input.reason,
        status: direct ? "approved" : "pending",
        direct,
        base_version: baseVersion,
        requested_by: userId,
        requested_at: now,
        decided_by: direct ? userId : null,
        decided_at: direct ? now : null,
        decision_note: null,
        slots: input.slots.filter((slot) => kinds.includes(slot.kind)),
      }),
    );
    if (inserted === "pending_exists") {
      return yield* new ConflictError({ message: "This scholar already has a pending request" });
    }
    return { id: inserted.id, status: direct ? "approved" : "pending" };
  });

/** Pending requests with a diff against what is in effect at each one's start week. Approvers only. */
export const listScheduleRequests = (): Effect.Effect<ScheduleRequestList, ForbiddenError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireApprover;
    const pending = yield* Effect.promise(() => store.getPendingChanges());
    if (pending.length === 0) return { requests: [] };

    const semesterIds = [...new Set(pending.map((change) => change.semester_id))];
    const scholarIds = [...new Set(pending.map((change) => change.scholar_id))];
    const [scholars, names, approvedBySemester] = yield* Effect.promise(() =>
      Promise.all([
        store.getScholars(scholarIds),
        store.getProfileNames(pending.flatMap((change) => (change.requested_by ? [change.requested_by] : []))),
        Promise.all(semesterIds.map((id) => store.getApprovedChanges(scholarIds, id))),
      ]),
    );
    const approvedAll = approvedBySemester.flat();

    const requests: ScheduleRequest[] = [...pending]
      .sort((a, b) => (a.requested_at < b.requested_at ? -1 : a.requested_at > b.requested_at ? 1 : a.id < b.id ? -1 : 1))
      .map((change) => {
        const scholar = scholars.get(change.scholar_id);
        const approved = approvedAll.filter((other) => other.scholar_id === change.scholar_id && other.semester_id === change.semester_id);
        const before = scheduleOn(timelineOf(approved), change.start_date);
        const after = sortSlots([...before.filter((slot) => !change.kinds.includes(slot.kind)), ...change.slots]);
        return {
          id: change.id,
          scholar_id: change.scholar_id,
          scholar_name: scholar?.name ?? change.scholar_id,
          requested_by_name: change.requested_by ? (names.get(change.requested_by) ?? "Unknown") : null,
          requested_at: change.requested_at,
          kinds: change.kinds,
          start_week: change.start_week,
          end_week: change.end_week,
          reason: change.reason,
          out_of_date: isOutOfDate(change, approved),
          required: scholar ? requiredMinutes(scholar) : { front_desk: 0, study_session: 0 },
          before,
          after,
        };
      });
    return { requests };
  });

const loadPending = (id: string) =>
  Effect.gen(function* () {
    const change = yield* Effect.promise(() => store.getChange(id));
    if (!change) return yield* new NotFoundError({ resource: "Schedule request", id });
    if (change.status !== "pending") return yield* new ConflictError({ message: `This request was already ${change.status}` });
    return change;
  });

const decide = (change: ChangeRecord, status: "approved" | "rejected" | "cancelled", note: string | null) =>
  Effect.gen(function* () {
    const { userId, asOf } = yield* CurrentCaller;
    const decided = yield* Effect.promise(() =>
      store.decideChange(change.id, { status, decided_by: userId, decided_at: asOf.toISOString(), decision_note: note }),
    );
    if (!decided) return yield* new ConflictError({ message: "This request was already decided" });
    return { id: decided.id, status: decided.status };
  });

type DecisionError = ForbiddenError | NotFoundError | ConflictError;

/** Apply a pending request. A request that is out of date can only be rejected. */
export const approveScheduleRequest = (id: string): Effect.Effect<ScheduleChangeResult, DecisionError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireApprover;
    const change = yield* loadPending(id);
    const approved = (yield* Effect.promise(() => store.getApprovedChanges([change.scholar_id], change.semester_id)));
    if (isOutOfDate(change, approved)) {
      return yield* new ConflictError({ message: "The schedule changed after this request was sent; reject it and ask for a new one" });
    }
    return yield* decide(change, "approved", null);
  });

export const rejectScheduleRequest = (id: string, note: string | null): Effect.Effect<ScheduleChangeResult, DecisionError, CurrentCaller> =>
  Effect.gen(function* () {
    yield* requireApprover;
    const change = yield* loadPending(id);
    return yield* decide(change, "rejected", note);
  });

/** Withdraw a pending request. Only the team leader who sent it may. */
export const cancelScheduleRequest = (id: string): Effect.Effect<ScheduleChangeResult, DecisionError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId } = yield* CurrentCaller;
    const change = yield* loadPending(id);
    if (change.requested_by !== userId) {
      return yield* new ForbiddenError({ reason: "Only the team leader who sent a request can cancel it" });
    }
    return yield* decide(change, "cancelled", null);
  });
