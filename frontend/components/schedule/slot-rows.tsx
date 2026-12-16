"use client"

import { Plus, Trash2 } from "lucide-react"
import type { ShiftKind } from "@css-atlas/shared/schedule"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { DAY_NAMES, KIND_LABEL, KIND_SHORT } from "./format"

export type DraftRow = { key: string; kind: ShiftKind; day_of_week: number; start_time: string; end_time: string }

/** Monday first, as the week reads on campus. */
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

/** The editable shifts of one kind, with a live total against the requirement. */
export function SlotRows({
  kind,
  rows,
  required,
  total,
  strict,
  touched,
  onChange,
  onAdd,
  onRemove,
}: {
  kind: ShiftKind
  rows: ReadonlyArray<DraftRow>
  required: number
  total: number
  /** Team leaders must hit the requirement exactly; approvers only see a warning. */
  strict: boolean
  /** This change sets this kind; only then does the requirement apply. */
  touched: boolean
  onChange: (key: string, patch: Partial<Pick<DraftRow, "day_of_week" | "start_time" | "end_time">>) => void
  onAdd: () => void
  onRemove: (key: string) => void
}) {
  const matches = total === required
  const label = KIND_LABEL[kind]
  return (
    <fieldset className="space-y-3 rounded-lg border p-3">
      <legend className="sr-only">{label} shifts</legend>
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{label}</h4>
        <p
          className={cn(
            "rounded-md px-2 py-0.5 text-sm tabular-nums",
            matches ? "bg-success-muted text-success-muted-foreground" : touched ? "bg-warning-muted text-warning-muted-foreground" : "bg-muted text-muted-foreground",
          )}
          aria-live="polite"
          data-testid={`total-${kind}`}
        >
          {KIND_SHORT[kind]} {total} / {required} min
        </p>
      </div>

      {rows.length === 0 ? <p className="text-sm text-muted-foreground">No {label.toLowerCase()} shifts.</p> : null}

      <div className="space-y-3">
        {rows.map((row, index) => (
          <div key={row.key} className="space-y-2 rounded-md bg-muted/40 p-2" role="group" aria-label={`${label} shift ${index + 1}`}>
            <div className="flex items-center gap-2">
              <Select value={String(row.day_of_week)} onValueChange={(value) => onChange(row.key, { day_of_week: Number(value) })}>
                <SelectTrigger className="min-h-11 flex-1 cursor-pointer bg-background" aria-label={`${label} shift ${index + 1} day`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAY_ORDER.map((day) => (
                    <SelectItem key={day} value={String(day)}>
                      {DAY_NAMES[day]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0 cursor-pointer" onClick={() => onRemove(row.key)}>
                <Trash2 className="size-4" />
                <span className="sr-only">Remove {label.toLowerCase()} shift {index + 1}</span>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1 text-xs text-muted-foreground">
                Start
                <Input type="time" step={300} value={row.start_time} onChange={(e) => onChange(row.key, { start_time: e.target.value })} className="min-h-11 bg-background text-base text-foreground" />
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                End
                <Input type="time" step={300} value={row.end_time} onChange={(e) => onChange(row.key, { end_time: e.target.value })} className="min-h-11 bg-background text-base text-foreground" />
              </label>
            </div>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" className="min-h-10 w-full cursor-pointer" onClick={onAdd}>
        <Plus className="size-4" />
        Add {label.toLowerCase()} shift
      </Button>

      {!matches && touched ? (
        <p className={cn("text-sm", strict ? "text-muted-foreground" : "rounded-sm bg-warning-muted px-2 py-1 text-warning-muted-foreground")} role={strict ? undefined : "note"}>
          {strict
            ? `Needs exactly ${required} min/week to send.`
            : `${required} min/week required, this schedule is ${total}.`}
        </p>
      ) : null}
    </fieldset>
  )
}
