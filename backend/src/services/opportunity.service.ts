/**
 * @file opportunity.service.ts
 * @module backend/services
 *
 * The crowdsourced career opportunities board.
 * Contract: @css-atlas/shared/contracts/opportunities. Table rules (RLS) live in
 * the 20261205200000_career_opportunities migration; this service applies the
 * same rules for the effective profile, so a developer's test persona sees and
 * may do what that persona would.
 *
 * ## Responsibilities
 * - List live posts and posts waiting for review
 * - Post, edit and remove (soft delete) opportunities
 * - Approve pending posts (team leaders)
 * - Order the board for the caller (shared/opportunity-relevance) from their
 *   saved preferences, majors, class year and the program's track record
 * - Save preferences; record "I got in" outcomes
 */
import { Effect } from "effect";
import { hasRoleAtLeast } from "@css-atlas/shared/auth";
import { easternIsoDate } from "@css-atlas/shared/eastern-time";
import { fieldsOfMajors, type FieldId } from "@css-atlas/shared/fields";
import { INDUSTRY_IDS } from "@css-atlas/shared/industries";
import { SKILL_IDS } from "@css-atlas/shared/opportunity-skills";
import {
  classYearOf,
  normalizeOrg,
  rankOpportunities,
  type ScholarContext,
} from "@css-atlas/shared/opportunity-relevance";
import {
  CLASS_YEARS,
  EXPERIENCE_LEVELS,
  OPPORTUNITY_STATUSES,
  OPPORTUNITY_TYPES,
  PAY_UNITS,
  WORK_MODES,
  type Opportunity,
  type OpportunityBoard,
  type OpportunityInput,
  type OpportunityPreferences,
  type OpportunityStatus,
} from "@css-atlas/shared/contracts/opportunities";
import { CurrentCaller } from "../context/current-caller.js";
import type { ProfilesRow } from "../models/user.model.js";
import { getSupabaseClient } from "../supabase/client.js";
import type { Database } from "../supabase/database.types.js";
import { ForbiddenError, NotFoundError } from "../utils/domain-error.js";

type OpportunityRow = Database["public"]["Tables"]["career_opportunities"]["Row"];

const OPPORTUNITY_COLUMNS =
  "id, title, organization, type, link, description, deadline, deadline_rolling, pay_min, pay_max, pay_unit, location, work_mode, majors, class_years, tags, industries, experience_required, status, created_at, created_by, poster:profiles!career_opportunities_created_by_fkey(first_name, last_name)";

type ListedRow = Omit<
  OpportunityRow,
  "updated_at" | "reviewed_at" | "reviewed_by" | "deleted_at" | "deleted_by"
> & { poster: { first_name: string | null; last_name: string | null } | null };

function oneOf<T extends string>(allowed: readonly T[], value: string | null): T | null {
  return allowed.find((option) => option === value) ?? null;
}

function posterName(poster: ListedRow["poster"]): string | null {
  const name = [poster?.first_name, poster?.last_name].filter(Boolean).join(" ").trim();
  return name || null;
}

/** How long a post counts as new. */
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

const NO_RELEVANCE = { score: 0, reasons: [], exploration: false, gated: false } as const;

/** A row as the board shows it to `userId` at `asOf`; `today` is asOf's "YYYY-MM-DD" in Eastern time. */
export function toOpportunity(row: ListedRow, userId: string, today: string, asOf: Date): Opportunity {
  const age = asOf.getTime() - Date.parse(row.created_at);
  return {
    id: row.id,
    title: row.title,
    organization: row.organization,
    type: oneOf(OPPORTUNITY_TYPES, row.type) ?? "program",
    link: row.link ?? "",
    description: row.description,
    deadline: row.deadline,
    deadline_rolling: row.deadline_rolling,
    pay_min: row.pay_min,
    pay_max: row.pay_max,
    pay_unit: oneOf(PAY_UNITS, row.pay_unit),
    location: row.location,
    work_mode: oneOf(WORK_MODES, row.work_mode),
    majors: row.majors,
    fields: fieldsOfMajors(row.majors),
    class_years: row.class_years.flatMap((year) => oneOf(CLASS_YEARS, year) ?? []),
    tags: row.tags,
    status: oneOf(OPPORTUNITY_STATUSES, row.status) ?? "pending",
    created_at: row.created_at,
    posted_by_name: posterName(row.poster),
    is_mine: row.created_by === userId,
    is_expired: !row.deadline_rolling && row.deadline !== null && row.deadline < today,
    industries: row.industries.flatMap((industry) => oneOf(INDUSTRY_IDS, industry) ?? []),
    experience_required: oneOf(EXPERIENCE_LEVELS, row.experience_required),
    is_new: age >= 0 && age <= NEW_FOR_MS,
    relevance: NO_RELEVANCE,
  };
}

export const EMPTY_PREFERENCES: OpportunityPreferences = {
  industries: [],
  exploring: false,
  skills: [],
  experience: null,
  completed: false,
};

type PreferencesRow = Database["public"]["Tables"]["opportunity_preferences"]["Row"];

export function toPreferences(row: PreferencesRow | null): OpportunityPreferences {
  if (!row) return EMPTY_PREFERENCES;
  return {
    industries: row.industries.flatMap((industry) => oneOf(INDUSTRY_IDS, industry) ?? []),
    exploring: row.exploring,
    skills: row.skills.flatMap((skill) => oneOf(SKILL_IDS, skill) ?? []),
    experience: oneOf(EXPERIENCE_LEVELS, row.experience),
    completed: row.completed,
  };
}

/** Most recent deadline first, so the folded "past deadline" list reads newest first. */
function byLatestDeadline(a: Opportunity, b: Opportunity): number {
  return (b.deadline ?? "").localeCompare(a.deadline ?? "");
}

/**
 * Pure assembly of the board: live posts for everyone, most relevant to the
 * caller first and expired last; pending posts for a reviewer, or only the
 * caller's own otherwise.
 */
export function buildBoard(input: {
  rows: readonly ListedRow[];
  userId: string;
  canReview: boolean;
  myFields: readonly FieldId[];
  preferences: OpportunityPreferences;
  cohort: number | null;
  trackRecord: readonly string[];
  today: string;
  asOf: Date;
}): OpportunityBoard {
  const all = input.rows.map((row) => toOpportunity(row, input.userId, input.today, input.asOf));
  const approved = all.filter((o) => o.status === "approved");
  const scholar: ScholarContext = {
    fields: input.myFields,
    industries: input.preferences.industries,
    exploring: input.preferences.exploring,
    skills: input.preferences.skills,
    experience: input.preferences.experience,
    classYear: classYearOf(input.cohort, input.today),
    trackRecordOrgs: input.trackRecord.map(normalizeOrg),
  };
  return {
    opportunities: [
      ...rankOpportunities(
        approved.filter((o) => !o.is_expired),
        scholar,
        input.today,
      ),
      ...approved.filter((o) => o.is_expired).sort(byLatestDeadline),
    ],
    pending: all
      .filter((o) => o.status === "pending" && (input.canReview || o.is_mine))
      .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0)),
    can_review: input.canReview,
    my_fields: [...input.myFields],
    preferences: input.preferences,
  };
}

/** Team leaders and above review posts; judged on the effective profile (a test persona's role). */
function isReviewer(profile: { app_role?: string | null } | null): boolean {
  return hasRoleAtLeast(profile?.app_role ?? null, "team_leader");
}

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((m): m is string => typeof m === "string") : [];
}

/** The effective profile's majors and minors (a test persona's own when acting as one). */
function majorsOf(profile: ProfilesRow | null): string[] {
  return [...textList(profile?.["majors"]), ...textList(profile?.["minors"])];
}

/** The year the effective profile started in the program, if known. */
function cohortOf(profile: ProfilesRow | null): number | null {
  const cohort = profile?.["cohort"];
  return typeof cohort === "number" ? cohort : null;
}

export const listOpportunities = (): Effect.Effect<OpportunityBoard, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, profile, asOf } = yield* CurrentCaller;
    const canReview = isReviewer(profile);
    const supabase = getSupabaseClient();

    const [rows, preferences, trackRecord] = yield* Effect.promise(async () =>
      Promise.all([
        supabase.from("career_opportunities").select(OPPORTUNITY_COLUMNS).is("deleted_at", null),
        supabase.from("opportunity_preferences").select("*").eq("profile_id", userId).maybeSingle(),
        supabase.rpc("opportunity_track_record"),
      ]),
    );
    if (rows.error) return yield* Effect.die(rows.error);
    if (preferences.error) return yield* Effect.die(preferences.error);
    if (trackRecord.error) return yield* Effect.die(trackRecord.error);

    return buildBoard({
      rows: rows.data,
      userId,
      canReview,
      myFields: fieldsOfMajors(majorsOf(profile)),
      preferences: toPreferences(preferences.data),
      cohort: cohortOf(profile),
      trackRecord: trackRecord.data.map((entry) => entry.organization),
      today: easternIsoDate(asOf),
      asOf,
    });
  });

/** The post's fields as stored. Arrays are copied because the input is readonly. */
function toColumns(input: OpportunityInput) {
  return {
    ...input,
    majors: [...input.majors],
    class_years: [...input.class_years],
    industries: [...input.industries],
    tags: [...new Set(input.tags.map((tag) => tag.toLowerCase()))],
    pay_min: input.pay_unit === "unpaid" ? null : input.pay_min,
    pay_max: input.pay_unit === "unpaid" ? null : input.pay_max,
  };
}

/** A team leader's post is live at once; anyone else's waits for review. */
export const createOpportunity = (
  input: OpportunityInput,
): Effect.Effect<{ id: number; status: OpportunityStatus }, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, profile, asOf } = yield* CurrentCaller;
    const canReview = isReviewer(profile);
    const review = canReview
      ? { status: "approved" as const, reviewed_by: userId, reviewed_at: asOf.toISOString() }
      : { status: "pending" as const };
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .insert({ ...toColumns(input), ...review, created_by: userId })
        .select("id")
        .single(),
    );
    if (error) return yield* Effect.die(error);
    return { id: data.id, status: review.status };
  });

/** Live (not removed) post by id, as RLS lets the caller see it. */
const findLive = (id: number) =>
  Effect.gen(function* () {
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .select("id, status, created_by")
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Opportunity", id: String(id) });
    return data;
  });

/** Edit your own post. Anyone but a team leader sends it back for review. */
export const updateOpportunity = (
  id: number,
  input: OpportunityInput,
): Effect.Effect<{ id: number; status: OpportunityStatus }, NotFoundError | ForbiddenError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, profile } = yield* CurrentCaller;
    const canReview = isReviewer(profile);
    const existing = yield* findLive(id);
    if (existing.created_by !== userId) {
      return yield* new ForbiddenError({ reason: "Only the person who posted this can edit it." });
    }
    const status: OpportunityStatus = canReview ? (oneOf(OPPORTUNITY_STATUSES, existing.status) ?? "pending") : "pending";
    const review = status === "pending" ? { status, reviewed_by: null, reviewed_at: null } : { status };

    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .update({ ...toColumns(input), ...review })
        .eq("id", id)
        .is("deleted_at", null)
        .select("id")
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Opportunity", id: String(id) });
    return { id: data.id, status };
  });

/** Soft delete: your own post, or any post for a team leader (which is also how one rejects). */
export const removeOpportunity = (
  id: number,
): Effect.Effect<{ id: number }, NotFoundError | ForbiddenError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, profile, asOf } = yield* CurrentCaller;
    const canReview = isReviewer(profile);
    const existing = yield* findLive(id);
    if (existing.created_by !== userId && !canReview) {
      return yield* new ForbiddenError({ reason: "Only the person who posted this or a team leader can remove it." });
    }
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .update({ deleted_at: asOf.toISOString(), deleted_by: userId })
        .eq("id", id)
        .is("deleted_at", null)
        .select("id")
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Opportunity", id: String(id) });
    return { id: data.id };
  });

/** Approve a pending post so everyone sees it. The route gates this to team leaders. */
export const approveOpportunity = (
  id: number,
): Effect.Effect<{ id: number; status: OpportunityStatus }, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, asOf } = yield* CurrentCaller;
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .update({ status: "approved", reviewed_by: userId, reviewed_at: asOf.toISOString() })
        .eq("id", id)
        .eq("status", "pending")
        .is("deleted_at", null)
        .select("id")
        .maybeSingle(),
    );
    if (error) return yield* Effect.die(error);
    if (!data) return yield* new NotFoundError({ resource: "Pending opportunity", id: String(id) });
    return { id: data.id, status: "approved" };
  });

/** Save the caller's own answers (the signed-in user's, also when previewing as a persona). */
export const saveOpportunityPreferences = (
  input: OpportunityPreferences,
): Effect.Effect<OpportunityPreferences, never, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, asOf } = yield* CurrentCaller;
    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("opportunity_preferences")
        .upsert({
          profile_id: userId,
          industries: [...new Set(input.industries)],
          exploring: input.exploring,
          skills: [...new Set(input.skills)],
          experience: input.experience,
          completed: input.completed,
          updated_at: asOf.toISOString(),
        })
        .select("*")
        .single(),
    );
    if (error) return yield* Effect.die(error);
    return toPreferences(data);
  });

/** "I got in": record that the caller was accepted to this post's program, for the track record. */
export const reportOpportunityOutcome = (
  id: number,
): Effect.Effect<{ id: number }, NotFoundError, CurrentCaller> =>
  Effect.gen(function* () {
    const { userId, asOf } = yield* CurrentCaller;
    const post = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("career_opportunities")
        .select("id, organization, title")
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle(),
    );
    if (post.error) return yield* Effect.die(post.error);
    const found = post.data;
    if (!found) return yield* new NotFoundError({ resource: "Opportunity", id: String(id) });

    const { data, error } = yield* Effect.promise(async () =>
      getSupabaseClient()
        .from("opportunity_outcomes")
        .insert({
          organization: found.organization,
          program: found.title,
          opportunity_id: found.id,
          year: Number(easternIsoDate(asOf).slice(0, 4)),
          profile_id: userId,
          source: "board",
        })
        .select("id")
        .single(),
    );
    if (error) return yield* Effect.die(error);
    return { id: data.id };
  });
