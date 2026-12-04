"use client"

/**
 * @file session-dialog.tsx
 * @module frontend/components/tutoring
 *
 * New session dialog: a tutor, a weekly slot or a one-off date, and a
 * location. Opened empty from Sessions, or prefilled from a tutor suggestion.
 */
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { validate } from "@css-atlas/shared/contract"
import { sessionInput, type Tutor } from "@css-atlas/shared/contracts/tutoring"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createSessionAction } from "@/lib/server/actions"
import { SELECT_CLASS, TimeSelect } from "./fields"
import { WEEKDAYS } from "./format"

export interface SessionDraft {
  tutorId?: string
  weekday?: number
  start?: string
  end?: string
}

/** Full screen on phones, a centered dialog from `sm` up. */
const RESPONSIVE_DIALOG =
  "h-[100dvh] max-w-none content-start overflow-y-auto rounded-none sm:h-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-lg"

export function SessionDialog({
  draft,
  tutors,
  onOpenChange,
}: {
  /** Null keeps the dialog closed. Mount with a fresh `key` per opening. */
  draft: SessionDraft | null
  tutors: readonly Tutor[]
  onOpenChange: (open: boolean) => void
}) {
  const activeTutors = tutors.filter((t) => t.active)
  const [tutorId, setTutorId] = useState(draft?.tutorId ?? activeTutors[0]?.id ?? "")
  const [kind, setKind] = useState<"weekly" | "one-off">("weekly")
  const [weekday, setWeekday] = useState(draft?.weekday ?? 1)
  const [date, setDate] = useState("")
  const [start, setStart] = useState(draft?.start ?? "16:00")
  const [end, setEnd] = useState(draft?.end ?? "17:00")
  const [location, setLocation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const input = {
      tutor_id: tutorId,
      weekday: kind === "weekly" ? weekday : null,
      one_off_date: kind === "one-off" ? date : null,
      start_time: start,
      end_time: end,
      location,
    }
    const parsed = validate(sessionInput, input)
    if (!parsed.ok) {
      setError(`${parsed.field} ${parsed.message}`.trim())
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await createSessionAction(input)
      if ("error" in result) {
        setError(result.error)
        return
      }
      toast.success("Session created")
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={draft !== null} onOpenChange={onOpenChange}>
      <DialogContent className={RESPONSIVE_DIALOG}>
        <DialogHeader className="text-left">
          <DialogTitle>New session</DialogTitle>
          <DialogDescription>
            Any scholar can attend any session for the tutor&apos;s courses. Add scholars after you create it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="session-tutor">Tutor</Label>
            <select id="session-tutor" className={SELECT_CLASS} value={tutorId} onChange={(e) => setTutorId(e.target.value)}>
              {activeTutors.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.first_name} {t.last_name}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">Repeats</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["weekly", "one-off"] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={kind === value ? "default" : "outline"}
                  className="cursor-pointer"
                  aria-pressed={kind === value}
                  onClick={() => setKind(value)}
                >
                  {value === "weekly" ? "Every week" : "One date only"}
                </Button>
              ))}
            </div>
          </fieldset>

          {kind === "weekly" ? (
            <div className="space-y-1.5">
              <Label htmlFor="session-weekday">Day</Label>
              <select
                id="session-weekday"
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
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="session-date">Date</Label>
              <Input id="session-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="session-start">From</Label>
              <TimeSelect id="session-start" label="From" value={start} onChange={setStart} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="session-end">To</Label>
              <TimeSelect id="session-end" label="To" value={end} onChange={setEnd} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="session-location">Location</Label>
            <Input
              id="session-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="MMH 1101"
              maxLength={200}
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || activeTutors.length === 0} className="cursor-pointer">
              {pending ? "Saving…" : "Create session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
