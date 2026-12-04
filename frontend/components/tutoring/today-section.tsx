"use client"

/**
 * @file today-section.tsx
 * @module frontend/components/tutoring
 *
 * Today's tutoring sessions and the plain-text announcement the coordinator
 * pastes into ELMS.
 */
import { Copy } from "lucide-react"
import { toast } from "sonner"
import type { TutoringOverview } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDay, formatRange } from "./format"

export function TodaySection({ today }: { today: TutoringOverview["today"] }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(today.announcement)
      toast.success("Announcement copied")
    } catch {
      toast.error("Couldn't copy. Select the text and copy it by hand.")
    }
  }

  return (
    <section aria-labelledby="tutoring-today" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="tutoring-today" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Today · {formatDay(today.date)}
        </h2>
        <Button type="button" size="sm" className="cursor-pointer" onClick={copy}>
          <Copy className="size-4" />
          Copy announcement
        </Button>
      </div>

      {today.occurrences.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No tutoring sessions today.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {today.occurrences.map((o) => (
            <li key={o.session_id} className="space-y-1 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{formatRange(o.start_time, o.end_time)}</span>
                <span>{o.tutor_name}</span>
                {o.status === "cancelled" ? <Badge variant="destructive">Cancelled</Badge> : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {o.courses.join(", ")} · {o.location} · {o.expected_count} expected
                {o.cancel_reason ? ` · ${o.cancel_reason}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
