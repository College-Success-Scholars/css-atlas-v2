"use client"

/**
 * @file availability-editor.tsx
 * @module frontend/components/tutoring
 *
 * A plain list of weekly free blocks with add and remove: weekday plus start
 * and end on the half hour. No drag grid.
 */
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import type { TimeBlock } from "@css-atlas/shared/contracts/tutoring"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { SELECT_CLASS, TimeSelect } from "./fields"
import { WEEKDAYS, formatRange, weekdayLabel } from "./format"

const byTime = (a: TimeBlock, b: TimeBlock) =>
  a.weekday - b.weekday || a.start_time.localeCompare(b.start_time) || a.end_time.localeCompare(b.end_time)

export function AvailabilityEditor({
  value,
  onChange,
}: {
  value: readonly TimeBlock[]
  onChange: (blocks: TimeBlock[]) => void
}) {
  const [weekday, setWeekday] = useState(1)
  const [start, setStart] = useState("16:00")
  const [end, setEnd] = useState("17:00")
  const [error, setError] = useState<string | null>(null)

  const add = () => {
    if (end <= start) {
      setError("End time must be after the start time.")
      return
    }
    setError(null)
    const exists = value.some((b) => b.weekday === weekday && b.start_time === start && b.end_time === end)
    if (!exists) onChange([...value, { weekday, start_time: start, end_time: end }].sort(byTime))
  }

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="divide-y rounded-lg border" aria-label="Weekly availability">
          {[...value].sort(byTime).map((block) => (
            <li
              key={`${block.weekday}-${block.start_time}-${block.end_time}`}
              className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
            >
              <span>
                <span className="font-medium">{weekdayLabel(block.weekday)}</span>{" "}
                {formatRange(block.start_time, block.end_time)}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 cursor-pointer"
                onClick={() => onChange(value.filter((b) => b !== block))}
              >
                <Trash2 className="size-4" />
                <span className="sr-only">
                  Remove {weekdayLabel(block.weekday)} {formatRange(block.start_time, block.end_time)}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-4 text-center text-sm text-muted-foreground">
          No availability yet. Add the times you are free each week.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <div className="col-span-2 space-y-1 sm:col-span-1">
          <Label htmlFor="availability-day">Day</Label>
          <select
            id="availability-day"
            className={SELECT_CLASS}
            value={weekday}
            onChange={(e) => setWeekday(Number(e.target.value))}
          >
            {WEEKDAYS.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="availability-start">From</Label>
          <TimeSelect id="availability-start" label="From" value={start} onChange={setStart} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="availability-end">To</Label>
          <TimeSelect id="availability-end" label="To" value={end} onChange={setEnd} />
        </div>
        <Button type="button" variant="outline" className="col-span-2 cursor-pointer sm:col-span-1" onClick={add}>
          <Plus className="size-4" />
          Add time
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
