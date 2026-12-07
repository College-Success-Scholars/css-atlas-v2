/**
 * @file opportunity-relevance.ts
 * @module shared
 *
 * Orders the opportunities board for one scholar. A points score built on
 * 80,000 Hours' career guide: evidence from people like you (CSS scholars got
 * in before) counts most, then interest (industries, majors), odds (near
 * campus), the right next step (class year, experience) and timing.
 * Matches only add points; nothing here removes a post because of an interest.
 *
 * Every point carries the plain-language reason the card shows, so the order
 * is explainable. Points are constants here so they are easy to tune.
 */
import type { FieldId } from "./fields.js";
import { industryLabel, type IndustryId } from "./industries.js";
import { skillLabel, skillsInText, type SkillId } from "./opportunity-skills.js";

export const EXPERIENCE_LEVELS = ["none", "coursework_projects", "prior_internship_research"] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const CLASS_YEARS = ["freshman", "sophomore", "junior", "senior", "graduate"] as const;
export type ClassYear = (typeof CLASS_YEARS)[number];

export const POINTS = {
  trackRecord: 4,
  industry: 3,
  major: 2,
  nearCampus: 2,
  classYear: 2,
  skill: 1,
  maxSkillPoints: 2,
  experience: 1,
  isNew: 1,
  closingSoon: 1,
} as const;

/** Days before a deadline when a post earns a "closes soon" point. */
const CLOSING_SOON_DAYS = 21;

/** Where most CSS placements were in summer 2026 (13 of 17): Maryland, DC, Northern Virginia, or campus. */
const NEAR_CAMPUS = /\b(md|maryland|dc|d\.c\.|washington,? d\.?c\.?|va|virginia|college park|bethesda|baltimore|arlington|mclean|silver spring|gaithersburg|rockville|columbia, md|annapolis|alexandria)\b/i;
const UMD = /\b(umd|university of maryland)\b/i;
/** Employers with a standing UMD presence (campus incubator, partnership). */
const UMD_PARTNERS = ["capital one"];

/** What the scholar told us, plus what Atlas already knows about them. */
export interface ScholarContext {
  /** Fields of the scholar's majors and minors. */
  readonly fields: readonly FieldId[];
  readonly industries: readonly IndustryId[];
  /** Answered "Not sure yet" for industries: gets more exploration picks. */
  readonly exploring: boolean;
  readonly skills: readonly SkillId[];
  readonly experience: ExperienceLevel | null;
  readonly classYear: ClassYear | null;
  /** Organizations a CSS scholar got into before, normalized with `normalizeOrg`. */
  readonly trackRecordOrgs: readonly string[];
}

/** The parts of a post the score reads. */
export interface Scorable {
  readonly title: string;
  readonly organization: string;
  readonly description: string | null;
  readonly location: string | null;
  readonly tags: readonly string[];
  readonly industries: readonly IndustryId[];
  readonly fields: readonly FieldId[];
  readonly class_years: readonly ClassYear[];
  readonly experience_required: ExperienceLevel | null;
  readonly deadline: string | null;
  readonly is_new: boolean;
  readonly is_expired: boolean;
}

export interface Relevance {
  readonly score: number;
  /** Highest-value reason first. */
  readonly reasons: readonly string[];
  /** Placed in an exploration slot: outside the scholar's industries and majors. */
  readonly exploration: boolean;
  /** Closed to the scholar's class year; left out of the relevance order. */
  readonly gated: boolean;
}

export function normalizeOrg(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function sameOrg(a: string, b: string): boolean {
  if (a.length < 4 || b.length < 4) return a === b;
  return a.includes(b) || b.includes(a);
}

const EXPERIENCE_RANK: Record<ExperienceLevel, number> = { none: 0, coursework_projects: 1, prior_internship_research: 2 };

/** Days from one "YYYY-MM-DD" to another. */
function daysBetween(from: string, to: string): number {
  const toUtc = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
}

/**
 * Class year from the year a scholar started (`cohort`) and today
 * ("YYYY-MM-DD"). The academic year turns over in August.
 */
export function classYearOf(cohort: number | null, today: string): ClassYear | null {
  if (cohort === null) return null;
  const [year, month] = today.split("-").map(Number);
  if (!year || !month) return null;
  const yearsIn = year - cohort + (month >= 8 ? 1 : 0);
  if (yearsIn < 1) return null;
  return CLASS_YEARS[Math.min(yearsIn, 4) - 1] ?? null;
}

export function isNearCampus(o: Pick<Scorable, "location" | "organization" | "title">): boolean {
  const org = normalizeOrg(o.organization);
  return (
    NEAR_CAMPUS.test(o.location ?? "") ||
    UMD.test(`${o.organization} ${o.title}`) ||
    UMD_PARTNERS.some((partner) => org.includes(partner))
  );
}

/** True when the post shares an industry or a major field with the scholar. */
export function matchesInterest(o: Scorable, s: ScholarContext): boolean {
  return o.industries.some((i) => s.industries.includes(i)) || o.fields.some((f) => s.fields.includes(f));
}

export function scoreOpportunity(o: Scorable, s: ScholarContext, today: string): Relevance {
  const earned: { points: number; reason: string }[] = [];
  const org = normalizeOrg(o.organization);

  if (s.trackRecordOrgs.some((known) => sameOrg(org, known))) {
    earned.push({ points: POINTS.trackRecord, reason: "CSS scholars got in before" });
  }
  const industry = o.industries.find((i) => s.industries.includes(i));
  if (industry) earned.push({ points: POINTS.industry, reason: `Matches ${industryLabel(industry)}` });
  if (o.fields.some((f) => s.fields.includes(f))) earned.push({ points: POINTS.major, reason: "Fits your major" });
  if (isNearCampus(o)) earned.push({ points: POINTS.nearCampus, reason: "Near campus" });

  const gated = s.classYear !== null && o.class_years.length > 0 && !o.class_years.includes(s.classYear);
  const earlyYears = o.class_years.length > 0 && o.class_years.every((y) => y === "freshman" || y === "sophomore");
  if (s.classYear !== null && o.class_years.includes(s.classYear)) {
    earned.push({ points: POINTS.classYear, reason: `Open to ${s.classYear}s` });
  } else if (earlyYears && s.classYear === null) {
    earned.push({ points: POINTS.classYear, reason: "For first- and second-years" });
  }

  const postSkills = skillsInText([o.title, o.description ?? "", ...o.tags].join(" "));
  const sharedSkills = postSkills.filter((skill) => s.skills.includes(skill)).slice(0, POINTS.maxSkillPoints);
  for (const skill of sharedSkills) earned.push({ points: POINTS.skill, reason: `Builds ${skillLabel(skill).toLowerCase()}` });

  if (o.experience_required !== null && s.experience !== null) {
    if (EXPERIENCE_RANK[o.experience_required] <= EXPERIENCE_RANK[s.experience]) {
      earned.push({
        points: POINTS.experience,
        reason: o.experience_required === "none" ? "No experience needed" : "Matches your experience",
      });
    }
  } else if (o.experience_required === "none") {
    earned.push({ points: POINTS.experience, reason: "No experience needed" });
  }

  if (o.is_new) earned.push({ points: POINTS.isNew, reason: "New" });
  if (!o.is_expired && o.deadline !== null) {
    const days = daysBetween(today, o.deadline);
    if (days >= 0 && days <= CLOSING_SOON_DAYS) earned.push({ points: POINTS.closingSoon, reason: "Closes soon" });
  }

  const ordered = [...earned].sort((a, b) => b.points - a.points);
  return {
    score: ordered.reduce((sum, e) => sum + e.points, 0),
    reasons: ordered.map((e) => e.reason),
    exploration: false,
    gated,
  };
}

/**
 * Orders posts by score (ties: soonest deadline, undated last), then fills
 * exploration slots with the best posts outside the scholar's interests:
 * 1 in 5, or 2 in 5 for a scholar who is still exploring. With no interests
 * known there is nothing to explore away from, so no slots. Gated posts go last.
 */
export function rankOpportunities<T extends Scorable>(
  posts: readonly T[],
  s: ScholarContext,
  today: string,
): (T & { relevance: Relevance })[] {
  const scored = posts.map((post) => ({ ...post, relevance: scoreOpportunity(post, s, today) }));
  const byScore = (a: (typeof scored)[number], b: (typeof scored)[number]) => {
    if (b.relevance.score !== a.relevance.score) return b.relevance.score - a.relevance.score;
    if (a.deadline === b.deadline) return 0;
    if (a.deadline === null) return 1;
    if (b.deadline === null) return -1;
    return a.deadline < b.deadline ? -1 : 1;
  };
  const open = scored.filter((p) => !p.relevance.gated).sort(byScore);
  const gated = scored.filter((p) => p.relevance.gated).sort(byScore);

  const hasInterests = s.industries.length > 0 || s.fields.length > 0;
  if (!hasInterests) return [...open, ...gated];

  const matching = open.filter((p) => matchesInterest(p, s));
  const outside = open.filter((p) => !matchesInterest(p, s));
  const isSlot = (position: number) => {
    const inFive = position % 5;
    return s.exploring ? inFive === 2 || inFive === 4 : inFive === 4;
  };
  const ordered: (T & { relevance: Relevance })[] = [];
  while (matching.length > 0 || outside.length > 0) {
    const takeOutside = (isSlot(ordered.length) && outside.length > 0) || matching.length === 0;
    const next = takeOutside ? outside.shift() : matching.shift();
    if (!next) break;
    const slotted = takeOutside && matching.length > 0;
    ordered.push(
      slotted
        ? {
            ...next,
            relevance: { ...next.relevance, exploration: true, reasons: ["Something different", ...next.relevance.reasons] },
          }
        : next,
    );
  }
  return [...ordered, ...gated];
}
