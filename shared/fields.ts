/**
 * @file fields.ts
 * @module shared
 *
 * Fields: the ten major clusters from the Dec 2026 career-paths report. The
 * roster stores majors as free text (68 spellings for about 45 majors), so a
 * major is placed in a field by keyword. Opportunities are tagged with field
 * labels, and the board shows each scholar the fields of their own majors.
 */

export const FIELDS = [
  { id: "computing", label: "Computing & Data", keywords: ["computer science", "machine learning", "math", "data science", "statistic", "cyber"] },
  { id: "engineering", label: "Engineering", keywords: ["engineer", "mechatronic"] },
  { id: "information", label: "Information Science/Systems", keywords: ["information", "technology and design"] },
  { id: "business", label: "Business & Economics", keywords: ["business", "financ", "accounting", "management", "marketing", "econ", "real estate", "omba"] },
  { id: "life_sciences", label: "Life & Physical Sciences", keywords: ["biolog", "biochem", "neuro", "chemistry", "physics", "astronomy", "environmental science"] },
  { id: "health", label: "Public Health & Health Professions", keywords: ["public health", "hearing and speech", "kinesiology", "nursing", "nutrition", "pre-med"] },
  { id: "social_sciences", label: "Social Sciences, Law & Policy", keywords: ["psyc", "criminolog", "sociolog", "government", "politic", "law", "anthropolog", "policy"] },
  { id: "media_humanities", label: "Communications, Media & Humanities", keywords: ["journalism", "communication", "english", "film", "cinema", "theatre", "history", "media", "spanish", "art history", "philosophy"] },
  { id: "architecture", label: "Architecture & Design", keywords: ["architecture", "urban", "landscape"] },
  { id: "undecided", label: "Undecided (Letters & Sciences)", keywords: ["letters and sciences", "undecided", "undicided", "undeclared", "exploring"] },
] as const satisfies readonly { id: string; label: string; keywords: readonly string[] }[];

export type FieldId = (typeof FIELDS)[number]["id"];

export const FIELD_IDS = [
  "computing",
  "engineering",
  "information",
  "business",
  "life_sciences",
  "health",
  "social_sciences",
  "media_humanities",
  "architecture",
  "undecided",
] as const satisfies readonly FieldId[];

const LABEL_BY_ID = new Map<FieldId, string>(FIELDS.map((field) => [field.id, field.label]));

export function fieldLabel(id: FieldId): string {
  return LABEL_BY_ID.get(id) ?? id;
}

export function isFieldId(value: string): value is FieldId {
  return LABEL_BY_ID.has(value as FieldId);
}

/**
 * The fields a major (or a field label) belongs to. A double major such as
 * "Computer Science and Film" can land in two. Unknown majors land in none.
 */
export function fieldsOfMajor(major: string): FieldId[] {
  const text = major.trim().toLowerCase();
  if (!text) return [];
  const byLabel = FIELDS.find((field) => field.label.toLowerCase() === text);
  if (byLabel) return [byLabel.id];
  return FIELDS.filter((field) => field.keywords.some((keyword) => text.includes(keyword))).map((field) => field.id);
}

/** Fields of a list of majors, in FIELDS order, without duplicates. */
export function fieldsOfMajors(majors: readonly string[] | null | undefined): FieldId[] {
  const found = new Set((majors ?? []).flatMap(fieldsOfMajor));
  return FIELD_IDS.filter((id) => found.has(id));
}
