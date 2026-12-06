/**
 * @file dev-profile.service.ts
 * @module backend/services
 *
 * Developer test profile lookup and effective identity resolution.
 */
import { getSupabaseClient } from "../supabase/client.js";
import type { ProfilesRow } from "../models/user.model.js";
import type { Database } from "../supabase/database.types.js";
import {
  type DevTestProfileRow,
  DEV_ACTIVE_PROFILE_HEADER,
  isDeveloperProfile,
  isValidUuid,
  mapTestProfileToEffectiveRow,
  PROGRAM_ADMINISTRATOR_ROLE,
} from "@css-atlas/shared/auth";

export type EffectiveProfileResult = {
  profile: ProfilesRow | null;
  realProfile: ProfilesRow | null;
  activeTestProfileId: string | null;
  isActingAsTestProfile: boolean;
};

const PROGRAM_ADMIN_SELECT =
  "id, student_id, program_role, app_role, first_name, last_name, cohort, fd_required, ss_required, teams, majors, mentee_count, user_roster!profiles_student_id_fkey(mentee_uids, mentee_count)";

type ProgramAdminRow = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  | "id"
  | "student_id"
  | "program_role"
  | "app_role"
  | "first_name"
  | "last_name"
  | "cohort"
  | "fd_required"
  | "ss_required"
  | "teams"
  | "majors"
  | "mentee_count"
> & {
  user_roster: { mentee_uids: string[] | null; mentee_count: number | null } | null;
};

/**
 * A real Program Administrator, shaped as a test profile so a developer can
 * "view as" them with the same switcher. The id is their profiles.id.
 */
function programAdminAsTestProfile(row: ProgramAdminRow): DevTestProfileRow | null {
  if (!row.student_id) return null;
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ") || "Program Administrator";
  return {
    id: row.id,
    label: `${name} · ${PROGRAM_ADMINISTRATOR_ROLE}`,
    roster_uid: row.student_id,
    program_role: row.program_role,
    app_role: row.app_role,
    first_name: row.first_name,
    last_name: row.last_name,
    cohort: row.cohort,
    fd_required: row.fd_required,
    ss_required: row.ss_required,
    teams: row.teams ?? [],
    majors: row.majors ?? [],
    mentee_uids: row.user_roster?.mentee_uids ?? [],
    mentee_count: row.mentee_count ?? row.user_roster?.mentee_count ?? 0,
  };
}

async function listProgramAdmins(): Promise<DevTestProfileRow[]> {
  const { data, error } = await getSupabaseClient()
    .from("profiles")
    .select(PROGRAM_ADMIN_SELECT)
    .eq("program_role", PROGRAM_ADMINISTRATOR_ROLE)
    .order("first_name");
  if (error) throw error;
  return (data ?? []).flatMap((row) => programAdminAsTestProfile(row) ?? []);
}

async function getProgramAdminById(id: string): Promise<DevTestProfileRow | null> {
  const { data, error } = await getSupabaseClient()
    .from("profiles")
    .select(PROGRAM_ADMIN_SELECT)
    .eq("id", id)
    .eq("program_role", PROGRAM_ADMINISTRATOR_ROLE)
    .maybeSingle();
  if (error) throw error;
  return data ? programAdminAsTestProfile(data) : null;
}

/** Program Administrators first (real people), then the test personas. */
export async function listTestProfiles(): Promise<DevTestProfileRow[]> {
  const supabase = getSupabaseClient();
  const [admins, { data, error }] = await Promise.all([
    listProgramAdmins(),
    supabase.from("dev_test_profiles").select("*").eq("is_active", true).order("label"),
  ]);
  if (error) throw error;
  return [...admins, ...((data ?? []) as DevTestProfileRow[])];
}

export async function getTestProfileById(id: string): Promise<DevTestProfileRow | null> {
  if (!isValidUuid(id)) return null;
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("dev_test_profiles")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return (data as DevTestProfileRow | null) ?? (await getProgramAdminById(id));
}

function readActiveTestProfileId(headers: Record<string, string | string[] | undefined>): string | null {
  const raw = headers[DEV_ACTIVE_PROFILE_HEADER];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !isValidUuid(value)) return null;
  return value;
}

export async function resolveEffectiveProfile(
  headers: Record<string, string | string[] | undefined>,
  realProfile: ProfilesRow | null,
): Promise<EffectiveProfileResult> {
  const base: EffectiveProfileResult = {
    profile: realProfile,
    realProfile,
    activeTestProfileId: null,
    isActingAsTestProfile: false,
  };

  if (!realProfile || !isDeveloperProfile(realProfile)) {
    return base;
  }

  const activeId = readActiveTestProfileId(headers);
  if (!activeId) {
    return base;
  }

  const testProfile = await getTestProfileById(activeId);
  if (!testProfile) {
    return base;
  }

  return {
    profile: mapTestProfileToEffectiveRow(realProfile, testProfile) as ProfilesRow,
    realProfile,
    activeTestProfileId: activeId,
    isActingAsTestProfile: true,
  };
}
