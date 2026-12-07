/**
 * @file contracts/opportunities.ts
 * @module shared/contracts
 *
 * Contract for /api/opportunities — a crowdsourced board of career
 * opportunities (internships, fellowships, scholarships, research, jobs,
 * programs, conferences, competitions) for every major and career path.
 *
 * Anyone signed in may post. A scholar's post waits for a team leader to
 * approve it; a team leader's post is live at once. Authors edit and remove
 * their own posts. Team leaders approve or reject pending posts and may remove
 * any post. Removing and rejecting are soft deletes.
 */
import { endpoint, rowId, Schema, SchemaTransformation } from "../contract.js";
import { FIELD_IDS } from "../fields.js";
import { INDUSTRY_IDS } from "../industries.js";
import { SKILL_IDS } from "../opportunity-skills.js";
import { CLASS_YEARS, EXPERIENCE_LEVELS } from "../opportunity-relevance.js";

export { CLASS_YEARS, EXPERIENCE_LEVELS };
export type { ClassYear, ExperienceLevel } from "../opportunity-relevance.js";

/** The program's own list of opportunity types (Internship & Research Team, Dec 2026). */
export const OPPORTUNITY_TYPES = [
  "internship",
  "job",
  "fellowship",
  "mentorship",
  "research",
  "program",
  "scholarship",
] as const;
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export const PAY_UNITS = ["hourly", "salary", "stipend", "unpaid"] as const;
export type PayUnit = (typeof PAY_UNITS)[number];

export const WORK_MODES = ["remote", "hybrid", "in_person"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const OPPORTUNITY_STATUSES = ["pending", "approved"] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];

/** Trimmed text of at most `max` characters, with blank text becoming null. */
function optionalText(max: number) {
  return Schema.NullOr(
    Schema.String.check(Schema.isMaxLength(max, { message: `must be ${max} characters or fewer` })),
  ).pipe(
    Schema.decodeTo(
      Schema.NullOr(Schema.String),
      SchemaTransformation.transform({
        decode: (text: string | null) => (text?.trim() ? text.trim() : null),
        encode: (text: string | null) => text,
      }),
    ),
  );
}

function requiredText(max: number) {
  return Schema.Trim.check(
    Schema.isMinLength(1, { message: "is required" }),
    Schema.isMaxLength(max, { message: `must be ${max} characters or fewer` }),
  );
}

/** A calendar date, "YYYY-MM-DD" (program-local, America/New_York). */
const isoDate = Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, { message: "must be a date (YYYY-MM-DD)" }));

const payAmount = Schema.Number.check(
  Schema.isFinite({ message: "must be a number" }),
  Schema.isGreaterThanOrEqualTo(0, { message: "can't be negative" }),
  Schema.isLessThanOrEqualTo(10_000_000, { message: "is too large" }),
);

const label = (max: number) =>
  Schema.Trim.check(
    Schema.isMinLength(1, { message: "can't be blank" }),
    Schema.isMaxLength(max, { message: `must be ${max} characters or fewer` }),
  );

/**
 * What a poster fills in. Exported so the form runs the same validation
 * before submitting.
 */
export const opportunityInput = Schema.Struct({
  title: requiredText(200),
  organization: requiredText(200),
  type: Schema.Literals(OPPORTUNITY_TYPES),
  link: Schema.Trim.check(
    Schema.isPattern(/^https?:\/\/\S+$/, { message: "must be a link starting with https://" }),
    Schema.isMaxLength(2000, { message: "must be 2000 characters or fewer" }),
  ),
  description: optionalText(4000),
  deadline: Schema.NullOr(isoDate),
  /** Applications are reviewed as they come in; may still have a final deadline. */
  deadline_rolling: Schema.Boolean,
  pay_min: Schema.NullOr(payAmount),
  pay_max: Schema.NullOr(payAmount),
  pay_unit: Schema.NullOr(Schema.Literals(PAY_UNITS)),
  location: optionalText(200),
  work_mode: Schema.NullOr(Schema.Literals(WORK_MODES)),
  /** Field labels (see shared/fields.ts) or major names. Empty means open to all majors. */
  majors: Schema.Array(label(100)).check(Schema.isMaxLength(30, { message: "can list at most 30 majors" })),
  /** Empty means any class year. */
  class_years: Schema.Array(Schema.Literals(CLASS_YEARS)),
  tags: Schema.Array(label(40)).check(Schema.isMaxLength(10, { message: "can list at most 10 tags" })),
  /** The kind of work. Drives matching with scholars' industries. Empty means not stated. */
  industries: Schema.Array(Schema.Literals(INDUSTRY_IDS)),
  /** What the posting asks for, copied from it. Null when it doesn't say. */
  experience_required: Schema.NullOr(Schema.Literals(EXPERIENCE_LEVELS)),
}).check(
  Schema.makeFilter((input) =>
    input.pay_min !== null && input.pay_max !== null && input.pay_min > input.pay_max
      ? { path: ["pay_max"], issue: "must be at least the minimum pay" }
      : undefined,
  ),
);
export type OpportunityInput = typeof opportunityInput.Type;

export const opportunity = Schema.Struct({
  id: Schema.Number,
  title: Schema.String,
  organization: Schema.String,
  type: Schema.Literals(OPPORTUNITY_TYPES),
  link: Schema.String,
  description: Schema.NullOr(Schema.String),
  deadline: Schema.NullOr(Schema.String),
  deadline_rolling: Schema.Boolean,
  pay_min: Schema.NullOr(Schema.Number),
  pay_max: Schema.NullOr(Schema.Number),
  pay_unit: Schema.NullOr(Schema.Literals(PAY_UNITS)),
  location: Schema.NullOr(Schema.String),
  work_mode: Schema.NullOr(Schema.Literals(WORK_MODES)),
  majors: Schema.Array(Schema.String),
  /** Fields the post's majors fall in. Empty when it lists no majors (open to all) or none of them match a field. */
  fields: Schema.Array(Schema.Literals(FIELD_IDS)),
  class_years: Schema.Array(Schema.Literals(CLASS_YEARS)),
  tags: Schema.Array(Schema.String),
  status: Schema.Literals(OPPORTUNITY_STATUSES),
  created_at: Schema.String,
  /** Poster's name when the caller may see it. */
  posted_by_name: Schema.NullOr(Schema.String),
  /** The caller posted it, so may edit and remove it. */
  is_mine: Schema.Boolean,
  /** Deadline is before today (America/New_York) and it is not rolling. */
  is_expired: Schema.Boolean,
  industries: Schema.Array(Schema.Literals(INDUSTRY_IDS)),
  experience_required: Schema.NullOr(Schema.Literals(EXPERIENCE_LEVELS)),
  /** Posted in the last 7 days. */
  is_new: Schema.Boolean,
  /** How well it fits the caller, and why (see shared/opportunity-relevance). */
  relevance: Schema.Struct({
    score: Schema.Number,
    reasons: Schema.Array(Schema.String),
    exploration: Schema.Boolean,
    gated: Schema.Boolean,
  }),
});
export type Opportunity = typeof opportunity.Type;

/** What a scholar told the board about where they're headed. Every part is optional. */
export const opportunityPreferences = Schema.Struct({
  industries: Schema.Array(Schema.Literals(INDUSTRY_IDS)).check(
    Schema.isMaxLength(22, { message: "can list at most 22 industries" }),
  ),
  /** Answered "Not sure yet" to industries. */
  exploring: Schema.Boolean,
  skills: Schema.Array(Schema.Literals(SKILL_IDS)).check(Schema.isMaxLength(3, { message: "pick up to 3 skills" })),
  experience: Schema.NullOr(Schema.Literals(EXPERIENCE_LEVELS)),
  /** Finished (or skipped through) the questions, so the board stops asking. */
  completed: Schema.Boolean,
});
export type OpportunityPreferences = typeof opportunityPreferences.Type;

export const opportunityBoard = Schema.Struct({
  /** Live posts, most relevant to the caller first (see shared/opportunity-relevance); expired last. */
  opportunities: Schema.Array(opportunity),
  /** Posts waiting for review: every one for a team leader, the caller's own otherwise. */
  pending: Schema.Array(opportunity),
  /** The caller may approve, reject and remove any post. */
  can_review: Schema.Boolean,
  /** Fields of the caller's majors (a test persona's when acting as one); the board opens on these. */
  my_fields: Schema.Array(Schema.Literals(FIELD_IDS)),
  preferences: opportunityPreferences,
});
export type OpportunityBoard = typeof opportunityBoard.Type;

const opportunityRef = Schema.Struct({ id: Schema.Number, status: Schema.Literals(OPPORTUNITY_STATUSES) });
const idParams = Schema.Struct({ id: rowId });

export const listOpportunities = endpoint({
  method: "GET",
  path: "/api/opportunities",
  access: "authenticated",
  output: opportunityBoard,
});

/** Post an opportunity. Live at once for a team leader, pending otherwise. */
export const createOpportunity = endpoint({
  method: "POST",
  path: "/api/opportunities",
  access: "authenticated",
  body: opportunityInput,
  output: opportunityRef,
  status: 201,
});

/** Edit your own post. A scholar's edit sends it back for review. */
export const updateOpportunity = endpoint({
  method: "PUT",
  path: "/api/opportunities/:id",
  access: "authenticated",
  params: idParams,
  body: opportunityInput,
  output: opportunityRef,
});

/** Remove a post (soft delete): your own, or any post for a team leader. */
export const removeOpportunity = endpoint({
  method: "POST",
  path: "/api/opportunities/:id/remove",
  access: "authenticated",
  params: idParams,
  output: Schema.Struct({ id: Schema.Number }),
});

/** Approve a pending post so everyone sees it. */
export const approveOpportunity = endpoint({
  method: "POST",
  path: "/api/opportunities/:id/approve",
  access: "team_leader",
  params: idParams,
  output: opportunityRef,
});

/** Save the caller's answers to the board's questions. */
export const saveOpportunityPreferences = endpoint({
  method: "PUT",
  path: "/api/opportunities/me/preferences",
  access: "authenticated",
  body: opportunityPreferences,
  output: opportunityPreferences,
});

/** "I got in": the caller was accepted to this post's program or org. Feeds the track record. */
export const reportOpportunityOutcome = endpoint({
  method: "POST",
  path: "/api/opportunities/:id/outcome",
  access: "authenticated",
  params: idParams,
  output: Schema.Struct({ id: Schema.Number }),
  status: 201,
});
