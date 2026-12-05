"use client"

/**
 * @file fields.tsx
 * @module frontend/components/tutoring
 *
 * Small form controls shared by the tutoring views: a course-code chip input
 * and a half-hour time select.
 */
import { useState } from "react"
import { X } from "lucide-react"
import { validate } from "@css-atlas/shared/contract"
import { courseCode } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TIME_OPTIONS, formatClock } from "./format"

export const SELECT_CLASS =
  "border-input dark:bg-input/30 h-9 w-full rounded-md border bg-transparent px-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm"

/** Course codes as removable chips. "math 140" is accepted and stored as MATH140. */
export function CourseInput({
  id,
  value,
  onChange,
}: {
  id: string
  value: readonly string[]
  onChange: (courses: string[]) => void
}) {
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)

  const add = () => {
    if (!draft.trim()) return
    const parsed = validate(courseCode, draft)
    if (!parsed.ok) {
      setError(parsed.message)
      return
    }
    setError(null)
    setDraft("")
    if (!value.includes(parsed.data)) onChange([...value, parsed.data])
  }

  return (
    <div className="space-y-2">
      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Courses">
          {value.map((course) => (
            <li key={course}>
              <Badge variant="secondary" className="gap-1 pr-1 font-normal">
                {course}
                <button
                  type="button"
                  className="cursor-pointer rounded-sm p-0.5 hover:bg-background/60"
                  aria-label={`Remove ${course}`}
                  onClick={() => onChange(value.filter((c) => c !== course))}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
          placeholder="MATH140"
          autoCapitalize="characters"
          aria-invalid={error !== null}
        />
        <Button type="button" variant="outline" className="cursor-pointer" onClick={add}>
          Add course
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

/** A select of half-hour times. */
export function TimeSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (time: string) => void
}) {
  return (
    <select id={id} aria-label={label} className={SELECT_CLASS} value={value} onChange={(e) => onChange(e.target.value)}>
      {TIME_OPTIONS.map((time) => (
        <option key={time} value={time}>
          {formatClock(time)}
        </option>
      ))}
    </select>
  )
}
