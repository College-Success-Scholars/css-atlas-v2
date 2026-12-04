/**
 * @file format.ts
 * @module frontend/components/assignments
 *
 * Display helpers for assignments.
 */

const TEAM_LABELS: Record<string, string> = { eboard: "E-Board" }

/** "database" → "Database", "front-desk" → "Front Desk"; a few names have fixed labels. */
export function formatTeam(team: string): string {
  return (
    TEAM_LABELS[team] ??
    team
      .split(/[-_]/)
      .filter(Boolean)
      .map((word) => word[0]!.toUpperCase() + word.slice(1))
      .join(" ")
  )
}

/** "2026-12-10" → "Thu, Dec 10". The date has no time zone, so it is formatted as-is. */
export function formatDueDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}
