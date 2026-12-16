"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarClock, ChevronDown, ChevronUp } from "lucide-react"
import { toast } from "sonner"
import { cancelScheduleRequest, type ScheduleChange, type ScholarSchedule } from "@css-atlas/shared/contracts/schedules"
import { SHIFT_KINDS, resolveTimeline, slotMinutes, slotsOn, type ShiftKind, type Slot } from "@css-atlas/shared/schedule"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Skeleton } from "@/components/ui/skeleton"
import { useScholarSchedule } from "@/hooks/use-scholar-schedule"
import { callEndpoint } from "@/lib/client/api-client"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "./confirm-dialog"
import { DAY_NAMES, formatInstantDate, formatTimeRange, formatWeekSpan, groupByDay, KIND_LABEL } from "./format"
import { ScheduleEditDialog } from "./schedule-edit-dialog"
import { SlotDiff } from "./slot-diff"

/**
 * A scholar's standing FD and SS shifts this week, any pending change request,
 * the history, and the way to ask for (or make) a change. Loads its own data so
 * every page that shows a scholar gets it the same way.
 */
export function ScheduleCard({ scholarId }: { scholarId: string }) {
  const router = useRouter()
  const { state, reload } = useScholarSchedule(scholarId)
  const [editing, setEditing] = useState(false)

  // The sidebar badge counts pending requests, so a change refreshes the server tree too.
  const changed = () => {
    reload()
    router.refresh()
  }

  if (state.status === "loading") return <Skeleton className="h-48 w-full rounded-xl" aria-label="Loading schedule" />
  if (state.status === "error") {
    return (
      <Card className="gap-0 py-0 shadow-none">
        <CardContent className="space-y-2 px-[18px] py-4">
          <p className="text-[15px] font-semibold">Schedule</p>
          <p className="text-sm text-destructive" role="alert">
            Could not load the schedule: {state.message}
          </p>
          <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={() => reload()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { schedule } = state
  return (
    <>
      <ScheduleSummary schedule={schedule} onEdit={() => setEditing(true)} onChanged={changed} />
      <ScheduleEditDialog
        open={editing}
        onOpenChange={setEditing}
        schedule={schedule}
        onSaved={changed}
        onReload={() => {
          setEditing(false)
          reload()
        }}
      />
    </>
  )
}

function ScheduleSummary({ schedule, onEdit, onChanged }: { schedule: ScholarSchedule; onEdit: () => void; onChanged: () => void }) {
  const timeline = useMemo(() => resolveTimeline(schedule.applied), [schedule.applied])
  const week = schedule.weeks.find((w) => w.week === schedule.current_week) ?? schedule.weeks[0]
  // The week's own dates, so a break still shows the last schedule instead of nothing.
  const date = week ? (schedule.today < week.start_date ? week.start_date : schedule.today > week.end_date ? week.end_date : schedule.today) : schedule.today
  const slots = SHIFT_KINDS.flatMap((kind) => slotsOn(timeline, kind, date))
  const lastWeek = schedule.weeks.at(-1)?.week ?? 1
  const blocked = !schedule.can_approve && schedule.pending !== null

  return (
    <Card className="min-w-0 gap-0 py-0 shadow-none" data-testid="schedule-card">
      <CardContent className="space-y-4 px-[18px] py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold">Schedule</h2>
            <p className="text-sm text-muted-foreground">Week {schedule.current_week} shifts, every week unless changed</p>
          </div>
          <Button type="button" className="min-h-11 cursor-pointer" disabled={blocked} onClick={onEdit}>
            <CalendarClock className="size-4" />
            Edit schedule
          </Button>
        </div>
        {blocked ? <p className="text-sm text-muted-foreground">A request is already waiting for approval, so no new one can be sent.</p> : null}

        <div className="grid gap-3 sm:grid-cols-2">
          {SHIFT_KINDS.map((kind) => (
            <KindShifts key={kind} kind={kind} slots={slots.filter((slot) => slot.kind === kind)} scheduled={slotMinutes(slots, kind)} required={schedule.required[kind]} />
          ))}
        </div>

        {schedule.pending ? <PendingBanner request={schedule.pending} lastWeek={lastWeek} canApprove={schedule.can_approve} onChanged={onChanged} /> : null}

        <History history={schedule.history} lastWeek={lastWeek} />
      </CardContent>
    </Card>
  )
}

function KindShifts({ kind, slots, scheduled, required }: { kind: ShiftKind; slots: Slot[]; scheduled: number; required: number }) {
  return (
    <section className="space-y-2 rounded-lg border p-3" aria-label={`${KIND_LABEL[kind]} shifts`}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{KIND_LABEL[kind]}</h3>
        <p className={cn("text-sm tabular-nums", scheduled === required ? "text-muted-foreground" : "text-warning-muted-foreground")}>
          {scheduled} of {required} min
        </p>
      </div>
      {slots.length === 0 ? (
        <p className="text-sm text-muted-foreground">No shifts</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {groupByDay(slots).map(({ day, slots: daySlots }) => (
            <li key={day} className="flex gap-3">
              <span className="w-10 shrink-0 font-medium">{DAY_NAMES[day]}</span>
              <span>{daySlots.map((slot) => formatTimeRange(slot.start_time, slot.end_time)).join(", ")}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function weeksOf(change: ScheduleChange, lastWeek: number) {
  return formatWeekSpan(change.start_week, change.end_week, lastWeek)
}

function PendingBanner({
  request,
  lastWeek,
  canApprove,
  onChanged,
}: {
  request: NonNullable<ScholarSchedule["pending"]>
  lastWeek: number
  canApprove: boolean
  onChanged: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function cancel() {
    setPending(true)
    const result = await callEndpoint(cancelScheduleRequest, { params: { id: request.id } })
    setPending(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast.success("Request cancelled")
    setConfirming(false)
    onChanged()
  }

  return (
    <div className="space-y-2 rounded-lg border border-warning/50 bg-warning-muted/40 p-3" role="status" data-testid="pending-request">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="warning">Pending</Badge>
        {request.out_of_date ? <Badge variant="destructive">Out of date</Badge> : null}
        <p className="text-sm font-medium">
          {weeksOf(request, lastWeek)} · requested by {request.requested_by_name ?? "someone"}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">{request.reason}</p>
      <SlotDiff removed={request.removed} added={request.added} />
      {request.out_of_date ? <p className="text-sm text-muted-foreground">The schedule changed after this was sent, so it can only be rejected.</p> : null}
      {canApprove ? <p className="text-sm text-muted-foreground">Approve or reject it from the Personal page.</p> : null}
      {request.is_mine ? (
        <Button type="button" variant="outline" size="sm" className="min-h-10 cursor-pointer" onClick={() => setConfirming(true)}>
          Cancel request
        </Button>
      ) : null}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Cancel this request?"
        description="The schedule stays as it is. You can send a new request afterward."
        confirmLabel="Cancel request"
        cancelLabel="Keep it"
        destructive
        pending={pending}
        error={error}
        onConfirm={() => void cancel()}
      />
    </div>
  )
}

const STATUS_BADGE = { pending: "warning", approved: "success", rejected: "destructive", cancelled: "secondary" } as const

function History({ history, lastWeek }: { history: ReadonlyArray<ScheduleChange>; lastWeek: number }) {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="-ml-2 min-h-10 cursor-pointer text-muted-foreground">
          {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          Change history ({history.length})
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className="mt-2 space-y-3">
          {history.map((change) => (
            <li key={change.id} className="space-y-1.5 rounded-lg border p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={STATUS_BADGE[change.status]} className="capitalize">
                  {change.status}
                </Badge>
                {change.direct && !change.imported ? <Badge variant="outline">Edited directly</Badge> : null}
                <span className="font-medium">{change.imported ? "Imported from the sign-up sheet" : weeksOf(change, lastWeek)}</span>
              </div>
              <p className="text-muted-foreground">
                {change.imported
                  ? formatInstantDate(change.requested_at)
                  : `${change.requested_by_name ?? "Someone"} · ${formatInstantDate(change.requested_at)}${change.decided_by_name && !change.direct ? ` · ${change.status} by ${change.decided_by_name}` : ""}`}
              </p>
              {change.imported ? null : <p>{change.reason}</p>}
              {change.decision_note ? <p className="text-muted-foreground">Note: {change.decision_note}</p> : null}
              {change.imported ? null : <SlotDiff removed={change.removed} added={change.added} />}
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  )
}
