/**
 * @file schedule-change.model.ts
 * @module backend/models
 *
 * Plain shapes for scholar schedule changes as the service layer sees them,
 * after schedule-store.ts has read the schedule_changes and
 * schedule_change_slots rows. Timestamps are normalized to UTC ISO strings
 * with millisecond precision, so they compare as text.
 *
 * ## What does NOT belong here
 * - Functions or runtime logic
 */
import type { ShiftKind, Slot } from "@css-atlas/shared/schedule";
import type { ScheduleStatus } from "@css-atlas/shared/contracts/schedules";

export interface ChangeRecord {
  id: string;
  scholar_id: string;
  semester_id: number;
  start_week: number;
  end_week: number | null;
  start_date: string;
  end_date: string | null;
  kinds: ShiftKind[];
  reason: string;
  status: ScheduleStatus;
  direct: boolean;
  base_version: string | null;
  requested_by: string | null;
  requested_at: string;
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  /** Only the slots of `kinds`. */
  slots: Slot[];
}

/** What to write for a new change. The database assigns the id. */
export type NewChange = Omit<ChangeRecord, "id">;

export interface SemesterRecord {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
}

export interface ScholarRecord {
  uid: string;
  name: string;
  /** Required minutes per week; 0 when the roster has none. */
  fd_required: number;
  ss_required: number;
}

/** The fields a decision (approve, reject, cancel) sets on a pending change. */
export interface Decision {
  status: Extract<ScheduleStatus, "approved" | "rejected" | "cancelled">;
  decided_by: string;
  decided_at: string;
  decision_note: string | null;
}
