import { History } from "lucide-react"
import { diffSlots, type PreviewRow, type ShiftKind } from "@css-atlas/shared/schedule"
import { cn } from "@/lib/utils"
import { formatSlot, formatWeekSpan, KIND_SHORT } from "./format"
import { SlotDiff } from "./slot-diff"

const plainSpan = (from: number, to: number) => (from === to ? `Week ${from}` : `Weeks ${from}-${to}`)

/**
 * Week by week, what a change does. This is the part that must be unmistakable:
 * which weeks change, which stay the same, what it overwrites, and what comes back.
 */
export function SchedulePreview({
  rows,
  touched,
  lastWeek,
  describeChange,
}: {
  rows: ReadonlyArray<PreviewRow>
  touched: ReadonlyArray<ShiftKind>
  lastWeek: number
  /** "Jovany's Dec 3 change" for a change id. */
  describeChange: (id: string) => string
}) {
  return (
    <ol className="space-y-2" aria-label="Weeks this change covers">
      {rows.map((row) => {
        const span = formatWeekSpan(row.from_week, row.to_week, lastWeek)
        if (row.status === "unchanged") {
          return (
            <li key={row.from_week} className="px-1 text-sm text-muted-foreground">
              <span className="font-medium">{span}:</span> unchanged
            </li>
          )
        }
        if (row.status === "reverts") {
          const back = row.after.filter((slot) => touched.includes(slot.kind))
          return (
            <li key={row.from_week} className="flex items-start gap-2 rounded-md border border-dashed px-3 py-2 text-sm">
              <History className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="font-medium">{span}:</span> back to{" "}
                {back.length > 0 ? back.map((slot) => `${formatSlot(slot)} (${KIND_SHORT[slot.kind]})`).join(", ") : `no ${touched.map((k) => KIND_SHORT[k]).join("/")} shifts`}
              </span>
            </li>
          )
        }
        const { removed, added } = diffSlots(row.before, row.after)
        return (
          <li key={row.from_week} className={cn("space-y-2 rounded-md border px-3 py-2", row.past && "border-warning/50")}>
            <p className="text-sm font-semibold">{span}: changes</p>
            <SlotDiff removed={removed} added={added} />
            {row.replaces.map((id) => (
              <p key={id} className="text-sm text-muted-foreground">
                Replaces {describeChange(id)} for {plainSpan(row.from_week, row.to_week).toLowerCase()}.
              </p>
            ))}
            {row.past ? (
              <p className="rounded-sm bg-warning-muted px-2 py-1 text-sm text-warning-muted-foreground" role="note">
                {plainSpan(row.from_week, row.to_week)} already happened; {row.from_week === row.to_week ? "its" : "their"} in-window minutes will be recalculated.
              </p>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
