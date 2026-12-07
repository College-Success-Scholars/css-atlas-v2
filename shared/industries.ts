/**
 * @file industries.ts
 * @module shared
 *
 * Industries: the kind of work an opportunity is, and the kind of work a
 * scholar may want later. Separate from fields (shared/fields.ts), which come
 * from majors: a computer engineering major may want Healthcare work.
 * The list is the program's own (Internship & Research Team, Dec 2026).
 *
 * Keywords pre-fill a post's industries from its title, organization and
 * description; the poster confirms or changes them.
 */

export const INDUSTRIES = [
  { id: "agriculture_food", label: "Agriculture & Food Science", keywords: ["agricultur", "food science", "farm", "nutrition", "usda"] },
  { id: "aviation_aerospace", label: "Aviation & Aerospace", keywords: ["aerospace", "aviation", "nasa", "aircraft", "space"] },
  { id: "business", label: "Business", keywords: ["business", "consulting", "management", "operations", "career fair"] },
  { id: "data_science", label: "Data Science", keywords: ["data science", "data analy", "machine learning", "analytics", "statistic"] },
  { id: "education", label: "Education", keywords: ["education", "teach", "tutor", "orientation", "school district"] },
  { id: "engineering", label: "Engineering", keywords: ["engineer", "nsbe", "swe ", "mechanical", "electrical", "civil", "hardware"] },
  { id: "entrepreneurship", label: "Entrepreneurship", keywords: ["entrepreneur", "startup", "start-up", "venture", "pitch", "imagine cup"] },
  { id: "environmental_science", label: "Environmental Science", keywords: ["environment", "climate", "ecolog", "sustainab", "conservation", "udall"] },
  { id: "finance", label: "Finance", keywords: ["finance", "financial", "bank", "investment", "analyst program", "capital one", "goldman"] },
  { id: "healthcare", label: "Healthcare", keywords: ["health professions", "hospital", "clinical", "medical", "medicine", "pre-med", "nursing"] },
  { id: "history_humanities", label: "History & Humanities", keywords: ["history", "humanities", "library", "museum", "archive", "smithsonian"] },
  { id: "international_languages", label: "International Affairs & Languages", keywords: ["international", "abroad", "language", "foreign", "fulbright", "boren", "gilman"] },
  { id: "kinesiology_sports_medicine", label: "Kinesiology & Sports Medicine", keywords: ["kinesiology", "sports medicine", "athletic", "physical therapy"] },
  { id: "law_public_policy", label: "Law & Public Policy", keywords: ["law", "legal", "policy", "government", "political", "truman", "attorney"] },
  { id: "marketing", label: "Marketing", keywords: ["marketing", "brand", "advertis"] },
  { id: "media_communications", label: "Media & Communications", keywords: ["journalism", "media", "communications", "news", "film", "performing arts", "broadcast"] },
  { id: "nonprofit_social_impact", label: "Nonprofit & Social Impact", keywords: ["nonprofit", "non-profit", "social impact", "community", "volunteer", "americorps"] },
  { id: "psychology_social_science", label: "Psychology & Social Science", keywords: ["psycholog", "sociolog", "social science", "behavioral", "anthropolog"] },
  { id: "public_health", label: "Public Health", keywords: ["public health", "epidemiolog", "global health"] },
  { id: "science_research", label: "Science & Research", keywords: ["research", "laboratory", "lab ", "reu", "scholars program", "science"] },
  { id: "skilled_trades_manufacturing", label: "Skilled Trades & Manufacturing", keywords: ["manufactur", "construction", "trades", "apprentice", "welding"] },
  { id: "technology", label: "Technology", keywords: ["software", "computer science", "technology", "tech ", "developer", "cyber", " it "] },
] as const satisfies readonly { id: string; label: string; keywords: readonly string[] }[];

export type IndustryId = (typeof INDUSTRIES)[number]["id"];

export const INDUSTRY_IDS = [
  "agriculture_food",
  "aviation_aerospace",
  "business",
  "data_science",
  "education",
  "engineering",
  "entrepreneurship",
  "environmental_science",
  "finance",
  "healthcare",
  "history_humanities",
  "international_languages",
  "kinesiology_sports_medicine",
  "law_public_policy",
  "marketing",
  "media_communications",
  "nonprofit_social_impact",
  "psychology_social_science",
  "public_health",
  "science_research",
  "skilled_trades_manufacturing",
  "technology",
] as const satisfies readonly IndustryId[];

const LABEL_BY_ID = new Map<IndustryId, string>(INDUSTRIES.map((industry) => [industry.id, industry.label]));

export function industryLabel(id: IndustryId): string {
  return LABEL_BY_ID.get(id) ?? id;
}

/** Industries whose keywords appear in the text, in list order. A suggestion for the post form. */
export function suggestIndustries(text: string): IndustryId[] {
  const haystack = ` ${text.toLowerCase()} `;
  return INDUSTRIES.filter((industry) => industry.keywords.some((keyword) => haystack.includes(keyword))).map(
    (industry) => industry.id,
  );
}
