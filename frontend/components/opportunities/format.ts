/**
 * @file format.ts
 * @module frontend/components/opportunities
 *
 * Labels and display helpers for the opportunities board.
 */
import type {
  ClassYear,
  Opportunity,
  OpportunityType,
  PayUnit,
  WorkMode,
} from "@css-atlas/shared/contracts/opportunities"
import type { FieldId } from "@css-atlas/shared/fields"

export const TYPE_LABELS: Record<OpportunityType, string> = {
  internship: "Internship",
  fellowship: "Fellowship",
  scholarship: "Scholarship",
  research: "Research",
  full_time: "Full-time job",
  program: "Program / pipeline",
  conference: "Conference",
  competition: "Competition / hackathon",
  other: "Other",
}

export const PAY_UNIT_LABELS: Record<PayUnit, string> = {
  hourly: "per hour",
  salary: "per year",
  stipend: "stipend",
  unpaid: "Unpaid",
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  in_person: "In person",
}

export const CLASS_YEAR_LABELS: Record<ClassYear, string> = {
  freshman: "Freshman",
  sophomore: "Sophomore",
  junior: "Junior",
  senior: "Senior",
  graduate: "Graduate",
}

const money = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: amount % 1 ? 2 : 0 })

/** "$20–$25 per hour", "$5,000 stipend", "Unpaid", or null when nothing is known. */
export function formatPay(o: Pick<Opportunity, "pay_min" | "pay_max" | "pay_unit">): string | null {
  if (o.pay_unit === "unpaid") return PAY_UNIT_LABELS.unpaid
  const amounts = [o.pay_min, o.pay_max].filter((n): n is number => n !== null)
  if (amounts.length === 0) return null
  const range =
    amounts.length === 2 && amounts[0] !== amounts[1] ? `${money(amounts[0]!)}–${money(amounts[1]!)}` : money(amounts[0]!)
  const prefix = o.pay_min === null && o.pay_max !== null ? "Up to " : o.pay_max === null ? "From " : ""
  return o.pay_unit ? `${prefix}${range} ${PAY_UNIT_LABELS[o.pay_unit]}` : `${prefix}${range}`
}

/** "2026-12-10" → "Dec 10, 2026". The date has no time zone, so it is formatted as-is. */
export function formatDeadline(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

/** What the deadline badge says, or null when there is nothing to show. */
export function deadlineLabel(o: Pick<Opportunity, "deadline" | "deadline_rolling" | "is_expired">): string | null {
  if (o.deadline_rolling) return o.deadline ? `Rolling · closes ${formatDeadline(o.deadline)}` : "Rolling"
  if (!o.deadline) return null
  return `${o.is_expired ? "Closed" : "Due"} ${formatDeadline(o.deadline)}`
}

/** Case-insensitive text match over the fields people search by. */
export function matchesSearch(o: Opportunity, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [o.title, o.organization, o.location ?? "", o.description ?? "", ...o.tags, ...o.majors]
    .join(" ")
    .toLowerCase()
    .includes(q)
}

/**
 * Shown when no field is picked (null), when the post is open to all majors
 * (lists none), or when it shares a field with the picked ones. A post whose
 * majors fall in no field shows only under All fields.
 */
export function matchesFields(
  o: Pick<Opportunity, "majors" | "fields">,
  fields: readonly FieldId[] | null,
): boolean {
  return fields === null || o.majors.length === 0 || o.fields.some((field) => fields.includes(field))
}
