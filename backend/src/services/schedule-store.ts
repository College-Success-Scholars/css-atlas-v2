/**
 * @file schedule-store.ts
 * @module backend/services
 *
 * Database access for scholar schedule changes (schedule_changes and
 * schedule_change_slots). Reads and writes with the service role: the
 * caller's rights are decided by schedule-change.service.ts before it gets here.
 *
 * ## What belongs here
 * - Queries, row mapping, timestamp normalization
 *
 * ## What does NOT belong here
 * - Who may do what, or how changes combine (schedule-change.service.ts, shared/schedule.ts)
 */
import type { ShiftKind, Slot } from "@css-atlas/shared/schedule";
import type { ScheduleStatus } from "@css-atlas/shared/contracts/schedules";
import type { ChangeRecord, Decision, NewChange, ScholarRecord, SemesterRecord } from "../models/schedule-change.model.js";
import { getTypedServiceRoleClient, type AppSupabaseClient } from "../supabase/client.js";

const CHANGE_COLUMNS =
  "id, scholar_id, semester_id, start_week, end_week, start_date, end_date, kinds, reason, status, direct, base_version, requested_by, requested_at, decided_by, decided_at, decision_note, schedule_change_slots(session_kind, day_of_week, start_time, end_time)";

const POSTGRES_UNIQUE_VIOLATION = "23505";

export const isoInstant = (value: string): string => new Date(value).toISOString();
const clock = (value: string): string => value.slice(0, 5);

export function toSlot(row: { session_kind: ShiftKind; day_of_week: number; start_time: string; end_time: string }): Slot {
  return { kind: row.session_kind, day_of_week: row.day_of_week, start_time: clock(row.start_time), end_time: clock(row.end_time) };
}

type ChangeRow = {
  id: string;
  scholar_id: string;
  semester_id: number;
  start_week: number;
  end_week: number | null;
  start_date: string;
  end_date: string | null;
  kinds: ShiftKind[];
  reason: string;
  status: string;
  direct: boolean;
  base_version: string | null;
  requested_by: string | null;
  requested_at: string;
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  schedule_change_slots: Array<{ session_kind: ShiftKind; day_of_week: number; start_time: string; end_time: string }>;
};

function toRecord(row: ChangeRow): ChangeRecord {
  const { schedule_change_slots, ...rest } = row;
  return {
    ...rest,
    status: row.status as ScheduleStatus,
    base_version: row.base_version && isoInstant(row.base_version),
    requested_at: isoInstant(row.requested_at),
    decided_at: row.decided_at && isoInstant(row.decided_at),
    slots: schedule_change_slots.map(toSlot),
  };
}

export async function getActiveSemester(): Promise<SemesterRecord | null> {
  const { data, error } = await getTypedServiceRoleClient()
    .from("semesters")
    .select("id, name, start_date, end_date")
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

const fullName = (row: { first_name: string | null; last_name: string | null }, fallback: string) =>
  [row.first_name, row.last_name].filter(Boolean).join(" ").trim() || fallback;

export async function getScholars(uids: ReadonlyArray<string>): Promise<Map<string, ScholarRecord>> {
  const scholars = new Map<string, ScholarRecord>();
  if (uids.length === 0) return scholars;
  const { data, error } = await getTypedServiceRoleClient()
    .from("user_roster")
    .select("uid, first_name, last_name, fd_required, ss_required")
    .in("uid", [...uids]);
  if (error) throw error;
  for (const row of data) {
    if (!row.uid) continue;
    scholars.set(row.uid, {
      uid: row.uid,
      name: fullName(row, row.uid),
      fd_required: Number(row.fd_required ?? 0),
      ss_required: Number(row.ss_required ?? 0),
    });
  }
  return scholars;
}

/** Display names for profile ids (requesters and deciders). */
export async function getProfileNames(ids: ReadonlyArray<string>): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  const unique = [...new Set(ids)];
  if (unique.length === 0) return names;
  const { data, error } = await getTypedServiceRoleClient().from("profiles").select("id, first_name, last_name").in("id", unique);
  if (error) throw error;
  for (const row of data) names.set(row.id, fullName(row, "Unknown"));
  return names;
}

/** Every change, in any status, for one scholar in one semester. */
export async function getChangesForScholar(scholarId: string, semesterId: number): Promise<ChangeRecord[]> {
  const { data, error } = await getTypedServiceRoleClient()
    .from("schedule_changes")
    .select(CHANGE_COLUMNS)
    .eq("scholar_id", scholarId)
    .eq("semester_id", semesterId);
  if (error) throw error;
  return data.map(toRecord);
}

/** Approved changes for these scholars in one semester. */
export async function getApprovedChanges(scholarIds: ReadonlyArray<string>, semesterId: number): Promise<ChangeRecord[]> {
  if (scholarIds.length === 0) return [];
  const { data, error } = await getTypedServiceRoleClient()
    .from("schedule_changes")
    .select(CHANGE_COLUMNS)
    .in("scholar_id", [...scholarIds])
    .eq("semester_id", semesterId)
    .eq("status", "approved");
  if (error) throw error;
  return data.map(toRecord);
}

export async function getPendingChanges(): Promise<ChangeRecord[]> {
  const { data, error } = await getTypedServiceRoleClient().from("schedule_changes").select(CHANGE_COLUMNS).eq("status", "pending");
  if (error) throw error;
  return data.map(toRecord);
}

export async function getChange(id: string): Promise<ChangeRecord | null> {
  const { data, error } = await getTypedServiceRoleClient().from("schedule_changes").select(CHANGE_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toRecord(data) : null;
}

/**
 * Insert a change and its slots in one transaction (insert_schedule_change).
 * Answers "pending_exists" when the scholar already has a pending request.
 */
export async function insertChange(change: NewChange): Promise<{ id: string } | "pending_exists"> {
  const { slots, ...row } = change;
  const { data, error } = await getTypedServiceRoleClient().rpc("insert_schedule_change", {
    p_change: row,
    p_slots: slots.map(({ kind, ...slot }) => ({ ...slot, session_kind: kind })),
  });
  if (error?.code === POSTGRES_UNIQUE_VIOLATION) return "pending_exists";
  if (error) throw error;
  return { id: data };
}

/** Set the decision on a change that is still pending. Null when it no longer is. */
export async function decideChange(id: string, decision: Decision): Promise<ChangeRecord | null> {
  const { data, error } = await getTypedServiceRoleClient()
    .from("schedule_changes")
    .update(decision)
    .eq("id", id)
    .eq("status", "pending")
    .select(CHANGE_COLUMNS)
    .maybeSingle();
  if (error) throw error;
  return data ? toRecord(data) : null;
}

/**
 * Approved changes with their semester's dates, read with the caller's client
 * so row-level security applies. Filter by scholars and/or one semester.
 */
export async function getApprovedChangesWithSemesters(
  client: AppSupabaseClient,
  filter: { scholarIds?: ReadonlyArray<string>; semesterId?: number },
): Promise<Array<{ change: ChangeRecord; semester: { start_date: string; end_date: string } }>> {
  if (filter.scholarIds?.length === 0) return [];
  let query = client
    .from("schedule_changes")
    .select(`${CHANGE_COLUMNS}, semesters(start_date, end_date)`)
    .eq("status", "approved");
  if (filter.scholarIds) query = query.in("scholar_id", [...filter.scholarIds]);
  if (filter.semesterId !== undefined) query = query.eq("semester_id", filter.semesterId);
  const { data, error } = await query;
  if (error) throw error;
  return data.map((row) => ({
    change: toRecord(row),
    semester: row.semesters,
  }));
}
