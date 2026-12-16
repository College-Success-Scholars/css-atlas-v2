import type { Slot } from "@css-atlas/shared/schedule"
import { cn } from "@/lib/utils"
import { formatSlot, KIND_SHORT } from "./format"

/**
 * Slots removed and added, like a git diff: removed ones struck through,
 * added ones highlighted. Each line also starts with a sign so the meaning
 * does not rely on colour.
 */
export function SlotDiff({
  removed,
  added,
  className,
}: {
  removed: ReadonlyArray<Slot>
  added: ReadonlyArray<Slot>
  className?: string
}) {
  if (removed.length === 0 && added.length === 0) return <p className="text-sm text-muted-foreground">No change to the shifts.</p>
  return (
    <ul className={cn("space-y-1 text-sm", className)} aria-label="Shift changes">
      {removed.map((slot) => (
        <li key={`-${slot.kind}${slot.day_of_week}${slot.start_time}`} className="flex items-baseline gap-2 rounded-sm px-2 py-1 bg-destructive/10">
          <span aria-hidden className="w-3 shrink-0 font-mono text-destructive">-</span>
          <span className="sr-only">Removed: </span>
          <s className="text-muted-foreground">{formatSlot(slot)}</s>
          <span className="ml-auto text-xs text-muted-foreground">{KIND_SHORT[slot.kind]}</span>
        </li>
      ))}
      {added.map((slot) => (
        <li key={`+${slot.kind}${slot.day_of_week}${slot.start_time}`} className="flex items-baseline gap-2 rounded-sm px-2 py-1 bg-success-muted text-success-muted-foreground">
          <span aria-hidden className="w-3 shrink-0 font-mono">+</span>
          <span className="sr-only">Added: </span>
          <span className="font-medium">{formatSlot(slot)}</span>
          <span className="ml-auto text-xs">{KIND_SHORT[slot.kind]}</span>
        </li>
      ))}
    </ul>
  )
}
