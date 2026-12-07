/**
 * @file opportunity-skills.ts
 * @module shared
 *
 * Skills a scholar may want to build. Ten come from what scholars reported
 * building in the Summer 2026 Opportunity Recap Form; three come from
 * 80,000 Hours' "most useful skills" (https://80000hours.org/skills/).
 *
 * Posts don't store skills. They are read from a post's text by keyword, so
 * posting needs no extra field.
 */

export const SKILLS = [
  { id: "engineering_design", label: "Engineering design and analysis", keywords: ["engineer", "design", "hvac", "systems", "quality", "cad"] },
  { id: "project_management", label: "Project management", keywords: ["project management", "project manager", "coordinat", "implementation", "construction"] },
  { id: "software_tech", label: "Software and tech", keywords: ["software", "coding", "programming", "developer", "computer science", "technology", "hackathon"] },
  { id: "mentoring_advising", label: "Mentoring and advising", keywords: ["mentor", "advis", "orientation", "tutor", "coach"] },
  { id: "data_analysis", label: "Data analysis", keywords: ["data", "analytics", "dashboard", "statistic", "quantitative"] },
  { id: "research", label: "Research (lab, field or computational)", keywords: ["research", "laboratory", " lab", "reu", "scientific"] },
  { id: "business_analysis", label: "Business analysis", keywords: ["business analyst", "analyst", "consulting", "strategy"] },
  { id: "writing_communicating", label: "Writing and communicating ideas", keywords: ["writing", "journalism", "reporting", "communications", "editorial", "media"] },
  { id: "law_policy_government", label: "Law, policy and government", keywords: ["law", "legal", "policy", "government", "public service", "political"] },
  { id: "operations_administration", label: "Operations and administration", keywords: ["operations", "administrative", "human resources", " hr ", "logistics"] },
  { id: "entrepreneurship_fundraising", label: "Entrepreneurship and fundraising", keywords: ["entrepreneur", "startup", "start-up", "fundrais", "venture", "pitch"] },
  { id: "global_languages", label: "Global experience and languages", keywords: ["abroad", "international", "language", "global", "foreign"] },
  { id: "specialist_expertise", label: "Specialist expertise in a field", keywords: [] },
] as const satisfies readonly { id: string; label: string; keywords: readonly string[] }[];

export type SkillId = (typeof SKILLS)[number]["id"];

export const SKILL_IDS = [
  "engineering_design",
  "project_management",
  "software_tech",
  "mentoring_advising",
  "data_analysis",
  "research",
  "business_analysis",
  "writing_communicating",
  "law_policy_government",
  "operations_administration",
  "entrepreneurship_fundraising",
  "global_languages",
  "specialist_expertise",
] as const satisfies readonly SkillId[];

const LABEL_BY_ID = new Map<SkillId, string>(SKILLS.map((skill) => [skill.id, skill.label]));

export function skillLabel(id: SkillId): string {
  return LABEL_BY_ID.get(id) ?? id;
}

/** Skills whose keywords appear in the text, in list order. */
export function skillsInText(text: string): SkillId[] {
  const haystack = ` ${text.toLowerCase()} `;
  return SKILLS.filter((skill) => skill.keywords.some((keyword) => haystack.includes(keyword))).map((skill) => skill.id);
}
