/**
 * @file assignment.service.ts
 * @module backend/services
 *
 * Assignments: forms and tasks the Program Coordinator sends to team leaders.
 * Contract: @css-atlas/shared/contracts/assignments. Table rules (RLS) live in
 * the 20261204160000_assignments migration; this service applies the same
 * audience rule so a developer's test persona sees what that persona would.
 *
 * ## Responsibilities
 * - List active assignments for the caller, with their private "done" marks
 * - Create, edit and archive assignments (developers only; the route gates it)
 * - Check an assignment off, or uncheck it, for the caller
 *
 * ## What does NOT belong here
 * - Slack intake (a later change writes rows with source = 'slack')
 */
import { Effect } from "effect";
import { isDeveloperProfile } from "@css-atlas/shared/auth";
import { getEasternDateParts } from "@css-atlas/shared/eastern-time";
import type { Assignment, AssignmentInput, AssignmentList } from "@css-atlas/shared/contracts/assignments";
import { CurrentCaller } from "../context/current-caller.js";
import { getSupabaseClient } from "../supabase/client.js";
import type { Database } from "../supabase/database.types.js";
import { NotFoundError } from "../utils/domain-error.js";

type AssignmentRow = Database["public"]["Tables"]["assignments"]["Row"];

const ASSIGNMENT_COLUMNS = "id, title, form_url, message, due_date, audience_teams, created_at";
type ListedRow = Pick<
  AssignmentRow,
  "id" | "title" | "form_url" | "message" | "due_date" | "audience_teams" | "created_at"
>;

/** "YYYY-MM-DD" for the program-local (America/New_York) day containing `asOf`. */
export function easternIsoDate(asOf: Date): string {
  const { year, month, day } = getEasternDateParts(asOf);
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Empty audience means every team leader; otherwise any shared team. */
export function isInAudience(audienceTeams: readonly string[], myTeams: readonly string[]): boolean {
  return audienceTeams.length === 0 || audienceTeams.some((team) => myTeams.includes(team));
}

/**
 * Pure assembly of the list the Personal page shows: audience filter, private
 * done marks, past-due flag and order (soonest due first, undated last, then
 * newest first).
 */
export function buildAssignmentList(input: {
  rows: readonly ListedRow[];
  completedIds: ReadonlySet<string>;
  myTeams: readonly string[];
  canManage: boolean;
  availableTeams: readonly string[];
  today: string;
}): AssignmentList {
  const assignments: Assignment[] = input.rows
    .map((row) => ({
      id: row.id,
      title: row.title,
      form_url: row.form_url,
      message: row.message,
      due_date: row.due_date,
      audience_teams: row.audience_teams,
      created_at: row.created_at,
      is_past_due: row.due_date !== null && row.due_date < input.today,
      assigned_to_me: isInAudience(row.audience_teams, input.myTeams),
      completed: input.completedIds.has(row.id),
    }))
    .filter((assignment) => input.canManage || assignment.assigned_to_me)
    .sort((a, b) => {
      if (a.due_date !== b.due_date) {
        if (a.due_date === null) return 1;
        if (b.due_date === null) return -1;
        return a.due_date < b.due_date ? -1 : 1;
      }
      return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0;
    });

  return {
    assignments,
    can_manage: input.canManage,
    available_teams: input.canManage ? [...input.availableTeams].sort() : [],
  };
}

const listAvailableTeams = Effect.gen(function* () {
  const { data, error } = yield* Effect.promise(async () =>
    getSupabaseClient().from("profiles").select("teams").not("teams", "is", null),
  );
  if (error) return yield* Effect.die(error);
  return [...new Set(data.flatMap((row) => row.teams ?? []))];
});

/** Active assignments for the caller: their own, or every one for a manager. */
export const listAssignments = (): Effect.Effect<AssignmentList, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, profile, asOf } = yield* CurrentCaller;
    const supabase = getSupabaseClient();
    const canManage = isDeveloperProfile(profile);

    const [assignments, completions, availableTeams] = yield* Effect.all([
      Effect.promise(async () =>
        supabase.from("assignments").select(ASSIGNMENT_COLUMNS).is("archived_at", null),
      ),
      Effect.promise(async () =>
        supabase.from("assignment_completions").select("assignment_id").eq("profile_id", userId),
      ),
      canManage ? listAvailableTeams : Effect.succeed([]),
    ]);
    if (assignments.error) return yield* Effect.die(assignments.error);
    if (completions.error) return yield* Effect.die(completions.error);

    return buildAssignmentList({
      rows: assignments.data,
      completedIds: new Set(completions.data.map((row) => row.assignment_id)),
      myTeams: profile?.teams ?? [],
      canManage,
      availableTeams,
      today: easternIsoDate(asOf),
    });
  });

export const createAssignment = (
  input: AssignmentInput,
): Effect.Effect<{ id: string }, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId } = yield* CurrentCaller;
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("assignments")
        .insert({ ...input, audience_teams: [...input.audience_teams], source: "atlas", created_by: userId })
        .select("id")
        .single(),
    );
    if (error) return yield* Effect.die(error);
    return { id: data.id };
  });

export const updateAssignment = (
  id: string,
  input: AssignmentInput,
): Effect.Effect<{ id: string }, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("assignments")
        .update({ ...input, audience_teams: [...input.audience_teams] })
        .eq("id", id)
        .is("archived_at", null)
        .select("id")
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Assignment", id });
    return { id: data.id };
  });

export const archiveAssignment = (id: string): Effect.Effect<{ id: string }, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { asOf } = yield* CurrentCaller;
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("assignments")
        .update({ archived_at: asOf.toISOString() })
        .eq("id", id)
        .is("archived_at", null)
        .select("id")
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Assignment", id });
    return { id: data.id };
  });

/**
 * Check an assignment off, or uncheck it, for the caller only. The mark is
 * keyed by the signed-in user, so it follows them across test personas.
 */
export const setAssignmentCompletion = (
  id: string,
  completed: boolean,
): Effect.Effect<{ id: string; completed: boolean }, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, asOf } = yield* CurrentCaller;
    const supabase = getSupabaseClient();

    // RLS returns only assignments the caller may see.
    const visible = yield* Effect.promise(async () =>
      supabase.from("assignments").select("id").eq("id", id).is("archived_at", null).maybeSingle(),
    );
    if (visible.error) return yield* Effect.die(visible.error);
    if (!visible.data) return yield* new NotFoundError({ resource: "Assignment", id });

    const { error } = yield* Effect.promise(async () =>
      completed
        ? supabase
            .from("assignment_completions")
            .upsert(
              { assignment_id: id, profile_id: userId, completed_at: asOf.toISOString() },
              { onConflict: "assignment_id,profile_id", ignoreDuplicates: true },
            )
        : supabase.from("assignment_completions").delete().eq("assignment_id", id).eq("profile_id", userId),
    );
    if (error) return yield* Effect.die(error);
    return { id, completed };
  });
