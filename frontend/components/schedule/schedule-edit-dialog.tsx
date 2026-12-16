"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { submitScheduleChange, type ScholarSchedule } from "@css-atlas/shared/contracts/schedules"
import {
  SHIFT_KINDS,
  changedKinds,
  clockMinutes,
  previewChange,
  resolveTimeline,
  scheduleOn,
  slotsOn,
  slotsProblem,
  diffSlots,
  type AppliedChange,
  type ShiftKind,
  type Slot,
} from "@css-atlas/shared/schedule"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { callEndpoint } from "@/lib/client/api-client"
import { ConfirmDialog } from "./confirm-dialog"
import { formatInstantDate, formatShortDate, formatWeekSpan, KIND_LABEL } from "./format"
import { SchedulePreview } from "./schedule-preview"
import { SlotDiff } from "./slot-diff"
import { SlotRows, type DraftRow } from "./slot-rows"

/** Full screen on phones, a centered dialog from `sm` up. */
const SHEET =
  "h-[100dvh] max-w-none content-start gap-5 overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[90dvh] sm:max-w-xl sm:rounded-lg sm:p-6"

let nextKey = 0
const draftRow = (slot: Omit<DraftRow, "key">): DraftRow => ({ ...slot, key: `row-${nextKey++}` })

const firstName = (name: string) => name.split(" ")[0] ?? name

/** Minutes the valid shifts of a kind add up to; a half-typed row counts as zero. */
function minutesOf(rows: ReadonlyArray<DraftRow>, kind: ShiftKind): number {
  return rows
    .filter((row) => row.kind === kind && row.start_time && row.end_time && row.end_time > row.start_time)
    .reduce((total, row) => total + clockMinutes(row.end_time) - clockMinutes(row.start_time), 0)
}

export function ScheduleEditDialog({
  open,
  onOpenChange,
  schedule,
  onSaved,
  onReload,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  schedule: ScholarSchedule
  /** The change went through. */
  onSaved: () => void
  /** The schedule moved while the dialog was open; fetch it again. */
  onReload: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={SHEET}>
        <EditForm schedule={schedule} onClose={() => onOpenChange(false)} onSaved={onSaved} onReload={onReload} />
      </DialogContent>
    </Dialog>
  )
}

function EditForm({
  schedule,
  onClose,
  onSaved,
  onReload,
}: {
  schedule: ScholarSchedule
  onClose: () => void
  onSaved: () => void
  onReload: () => void
}) {
  const isApprover = schedule.can_approve
  const timeline = useMemo(() => resolveTimeline(schedule.applied), [schedule.applied])
  const lastWeek = schedule.weeks.at(-1)?.week ?? 1
  const weekInfo = (week: number) => schedule.weeks.find((w) => w.week === week) ?? schedule.weeks[0]!

  const rowsFor = (week: number): DraftRow[] =>
    scheduleOn(timeline, weekInfo(week).start_date).map(({ kind, day_of_week, start_time, end_time }) =>
      draftRow({ kind, day_of_week, start_time, end_time }),
    )

  const [startWeek, setStartWeek] = useState(schedule.current_week)
  const [limited, setLimited] = useState(false)
  const [endWeek, setEndWeek] = useState(schedule.current_week)
  const [rows, setRows] = useState<DraftRow[]>(() => rowsFor(schedule.current_week))
  const [edited, setEdited] = useState(false)
  const [reason, setReason] = useState("")
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stale, setStale] = useState(false)

  const start = weekInfo(startWeek)
  const end = limited ? weekInfo(endWeek) : null
  const slots: Slot[] = rows.map(({ key: _key, ...slot }) => slot)
  const problem = slotsProblem(slots)
  const touched = problem ? [] : changedKinds(timeline, start.start_date, slots)
  const required = schedule.required
  const totals = { front_desk: minutesOf(rows, "front_desk"), study_session: minutesOf(rows, "study_session") }
  const exact = touched.every((kind) => totals[kind] === required[kind])
  const pendingBlocks = !isApprover && schedule.pending !== null

  const blocker = pendingBlocks
    ? "This scholar already has a pending request."
    : problem ??
      (touched.length === 0
        ? "Change at least one shift to continue."
        : !isApprover && !exact
          ? "Each changed kind must total its required minutes."
          : reason.trim() === ""
            ? "Add a reason to continue."
            : null)

  const proposed: AppliedChange = {
    id: "proposed",
    kinds: touched,
    start_date: start.start_date,
    end_date: end?.end_date ?? null,
    decided_at: "9999-12-31T00:00:00.000Z",
    slots: slots.filter((slot) => touched.includes(slot.kind)),
  }
  const preview = problem || touched.length === 0 ? [] : previewChange(timeline, proposed, schedule.weeks, schedule.today)

  const describeChange = (id: string) => {
    const change = schedule.history.find((entry) => entry.id === id)
    if (!change || change.imported) return "the sign-up sheet schedule"
    const who = change.decided_by_name ?? change.requested_by_name
    return `${who ? `${firstName(who)}'s ` : ""}${formatInstantDate(change.decided_at ?? change.requested_at)} change`
  }

  const chooseStart = (week: number) => {
    setStartWeek(week)
    if (endWeek < week) setEndWeek(week)
    // Keep what the person typed; only an untouched draft follows the chosen week.
    if (!edited) setRows(rowsFor(week))
  }
  const edit = (next: (current: DraftRow[]) => DraftRow[]) => {
    setEdited(true)
    setRows(next)
  }

  const span = formatWeekSpan(startWeek, end ? endWeek : null, lastWeek)
  const dates = `${formatShortDate(start.start_date)} to ${end ? formatShortDate(end.end_date) : formatShortDate(schedule.semester.end_date)}`
  const pastWeeksChange = preview.some((row) => row.status === "changed" && row.past)

  async function send() {
    setSending(true)
    setError(null)
    const result = await callEndpoint(submitScheduleChange, {
      params: { uid: schedule.scholar_id },
      body: { start_week: startWeek, end_week: end ? endWeek : null, reason, slots, base_version: schedule.base_version },
    })
    setSending(false)
    if (!result.ok) {
      setConfirming(false)
      setError(result.error)
      setStale(result.status === 409 && /changed/i.test(result.error))
      return
    }
    toast.success(isApprover ? "Schedule updated" : "Request sent")
    onClose()
    onSaved()
  }

  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle>{isApprover ? "Edit schedule" : "Request a schedule change"}</DialogTitle>
        <DialogDescription>
          {schedule.scholar_name} · {schedule.semester.name}. {isApprover ? "Saving applies it right away." : "An approver reviews it before it applies."}{" "}
          To forgive missed time, log an excuse instead.
        </DialogDescription>
      </DialogHeader>

      <section className="space-y-3" aria-labelledby="schedule-weeks-heading">
        <h3 id="schedule-weeks-heading" className="text-sm font-semibold">
          Which weeks
        </h3>
        <div className="space-y-1.5">
          <Label htmlFor="schedule-start-week">Starting week</Label>
          <WeekSelect id="schedule-start-week" value={startWeek} weeks={schedule.weeks} currentWeek={schedule.current_week} today={schedule.today} onChange={chooseStart} />
        </div>
        {limited ? (
          <div className="space-y-1.5">
            <Label htmlFor="schedule-end-week">Through week</Label>
            <WeekSelect id="schedule-end-week" value={endWeek} weeks={schedule.weeks.filter((w) => w.week >= startWeek)} currentWeek={schedule.current_week} today={schedule.today} onChange={setEndWeek} />
            <Button type="button" variant="link" size="sm" className="h-auto cursor-pointer p-0 text-sm" onClick={() => setLimited(false)}>
              Apply through the end of the semester instead
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            From week {startWeek} onward, to the end of the semester.{" "}
            <button type="button" className="cursor-pointer text-xs underline underline-offset-2" onClick={() => setLimited(true)}>
              Only for certain weeks
            </button>
          </p>
        )}
        <p className="rounded-md bg-muted px-3 py-2 text-sm" data-testid="week-summary">
          <span className="font-medium">{span}</span> · {dates}
        </p>
      </section>

      <section className="space-y-3" aria-labelledby="schedule-shifts-heading">
        <h3 id="schedule-shifts-heading" className="text-sm font-semibold">
          Shifts from week {startWeek}
        </h3>
        {SHIFT_KINDS.map((kind) => (
          <SlotRows
            key={kind}
            kind={kind}
            rows={rows.filter((row) => row.kind === kind)}
            required={required[kind]}
            total={totals[kind]}
            strict={!isApprover}
            touched={touched.includes(kind)}
            onChange={(key, patch) => edit((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)))}
            onAdd={() => edit((current) => [...current, draftRow({ kind, day_of_week: 1, start_time: "15:00", end_time: "16:00" })])}
            onRemove={(key) => edit((current) => current.filter((row) => row.key !== key))}
          />
        ))}
      </section>

      <section className="space-y-2" aria-labelledby="schedule-preview-heading">
        <h3 id="schedule-preview-heading" className="text-sm font-semibold">
          What changes
        </h3>
        {preview.length > 0 ? (
          <SchedulePreview rows={preview} touched={touched} lastWeek={lastWeek} describeChange={describeChange} />
        ) : (
          <p className="text-sm text-muted-foreground">{problem ?? "Nothing changes yet. Edit a shift above."}</p>
        )}
      </section>

      <div className="space-y-1.5">
        <Label htmlFor="schedule-reason">Reason</Label>
        <textarea
          id="schedule-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={1000}
          required
          placeholder="Why does this schedule need to change?"
          className="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
        />
      </div>

      {error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-destructive">{error}</p>
          {stale ? (
            <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={onReload}>
              Reload the schedule
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="sticky bottom-0 -mx-4 space-y-2 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:px-0 sm:pb-0">
        {blocker ? (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {blocker}
          </p>
        ) : null}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <Button type="button" variant="outline" className="min-h-11 cursor-pointer" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" className="min-h-11 cursor-pointer" disabled={blocker !== null} onClick={() => setConfirming(true)}>
            {isApprover ? "Save change" : "Send request"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={isApprover ? "Save this change?" : "Send this request?"}
        description={
          isApprover
            ? `It applies right away and is logged as made by you. ${schedule.scholar_name}'s schedule changes for ${span.toLowerCase()}.`
            : `An approver will review it. ${schedule.scholar_name}'s schedule changes for ${span.toLowerCase()} only if it is approved.`
        }
        confirmLabel={isApprover ? "Save change" : "Send request"}
        pending={sending}
        error={error}
        onConfirm={() => void send()}
      >
        <div className="space-y-3 text-sm">
          <p>
            <span className="font-medium">{span}</span> · {dates}
          </p>
          {touched.map((kind) => {
            const { removed, added } = diffSlots(slotsOn(timeline, kind, start.start_date), slots.filter((slot) => slot.kind === kind))
            return (
              <div key={kind} className="space-y-1">
                <p className="font-medium">{KIND_LABEL[kind]}</p>
                <SlotDiff removed={removed} added={added} />
              </div>
            )
          })}
          {pastWeeksChange ? (
            <p className="rounded-sm bg-warning-muted px-2 py-1 text-warning-muted-foreground" role="note">
              Some of these weeks already happened; their in-window minutes will be recalculated.
            </p>
          ) : null}
          <p className="text-muted-foreground">Reason: {reason.trim()}</p>
        </div>
      </ConfirmDialog>
    </>
  )
}

function WeekSelect({
  id,
  value,
  weeks,
  currentWeek,
  today,
  onChange,
}: {
  id: string
  value: number
  weeks: ScholarSchedule["weeks"]
  currentWeek: number
  today: string
  onChange: (week: number) => void
}) {
  return (
    <Select value={String(value)} onValueChange={(week) => onChange(Number(week))}>
      <SelectTrigger id={id} className="min-h-11 w-full cursor-pointer bg-background">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {weeks.map((week) => (
          <SelectItem key={week.week} value={String(week.week)}>
            Week {week.week} · {formatShortDate(week.start_date)}-{formatShortDate(week.end_date)}
            {week.week === currentWeek ? " · this week" : week.end_date < today ? " · past" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
