import type { TeamLeaderRow } from "@css-atlas/shared/contracts/users";

export type DirectoryView = "flat" | "grouped";
export type DirectorySort = "asc" | "desc";

export type { DirectoryPerson } from "@css-atlas/shared/contracts/users";

export type DirectoryFilters = {
  team: string;
  programRole: string;
  cohort: string;
};

export type DirectoryState = DirectoryFilters & {
  view: DirectoryView;
  search: string;
  sort: DirectorySort;
};

export const initialDirectoryState: DirectoryState = {
  view: "flat",
  search: "",
  sort: "asc",
  team: "",
  programRole: "",
  cohort: "",
};

export function activeFilterCount(filters: DirectoryFilters) {
  return Object.values(filters).filter(Boolean).length;
}

/** Detail-page path for a mentee; null keeps the directory's profile modal. */
export function directoryMenteePath(
  uid: string | null,
  isMentee: boolean,
  cohort?: number | null,
): string | null {
  if (!uid || !isMentee) return null;
  const path = `/dashboard/directory/${encodeURIComponent(uid)}`;
  return cohort != null && Number.isFinite(cohort) ? `${path}?cohort=${cohort}` : path;
}

/** A row from GET /api/users/team-leaders, trimmed to what the Directory reads. */
export type DirectoryTeamLeader = Pick<TeamLeaderRow, "uid" | "mentee_count" | "mentee_uids">;

/** Indexes team leaders by UID; Directory rows carry no team leader flag of their own. */
export function teamLeadersByUid(rows: ReadonlyArray<DirectoryTeamLeader>): Map<string, DirectoryTeamLeader> {
  return new Map(rows.map((row) => [row.uid, row]));
}

/** The team leader behind a Directory row; null keeps the row's existing open behavior. */
export function directoryTeamLeaderFor(
  uid: string | null,
  teamLeaders: ReadonlyMap<string, DirectoryTeamLeader>,
): DirectoryTeamLeader | null {
  return uid ? teamLeaders.get(uid) ?? null : null;
}

/** The /api/users/directory query for the current filters, in the shape `callEndpoint` takes. */
export function directoryQuery(state: DirectoryState, cursor?: string | null, group?: string, limit?: number) {
  return {
    view: state.view,
    sort: state.sort,
    ...(state.search ? { search: state.search } : {}),
    ...(state.team ? { team: state.team } : {}),
    ...(state.programRole ? { programRole: state.programRole } : {}),
    ...(state.cohort ? { cohort: state.cohort } : {}),
    ...(cursor ? { cursor } : {}),
    ...(group ? { group } : {}),
    ...(limit ? { limit } : {}),
  };
}
