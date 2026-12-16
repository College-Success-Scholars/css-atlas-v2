"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  approveScheduleRequest,
  rejectScheduleRequest,
  type ScheduleRequest,
  type ScheduleRequestList,
} from "@css-atlas/shared/contracts/schedules"
import { diffSlots, SHIFT_KINDS } from "@css-atlas/shared/schedule"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { callEndpoint } from "@/lib/client/api-client"
import { ConfirmDialog } from "./confirm-dialog"
import { formatInstantDate, formatSlot, formatWeekSpan, groupByDay, KIND_LABEL } from "./format"
import { SlotDiff } from "./slot-diff"

type Action = "approve" | "reject"

const weeksOf = (request: ScheduleRequest) => formatWeekSpan(request.start_week, request.end_week, Number.MAX_SAFE_INTEGER)

/**
 * Pending schedule change requests for approvers. Each card shows what would
 * change, with the full new schedule one tap away. Approving and rejecting both
 * ask first; a request that is out of date can only be rejected.
 */
export function ScheduleRequestsSection({ list }: { list: ScheduleRequestList }) {
  return (
    <section aria-labelledby="schedule-requests-heading" className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 id="schedule-requests-heading" className="text-base font-semibold">
          Schedule requests
        </h2>
        {list.requests.length > 0 ? <Badge variant="warning">{list.requests.length}</Badge> : null}
      </div>
      {list.requests.length === 0 ? (
        <p className="text-sm text-muted-foreground">No schedule requests waiting.</p>
      ) : (
        <ul className="space-y-3">
          {list.requests.map((request) => (
            <li key={request.id}>
              <RequestCard request={request} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RequestCard({ request }: { request: ScheduleRequest }) {
  const router = useRouter()
  const [showFull, setShowFull] = useState(false)
  const [action, setAction] = useState<Action | null>(null)
  const [note, setNote] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { removed, added } = diffSlots(request.before, request.after)

  function open(next: Action | null) {
    setAction(next)
    setError(null)
  }

  async function decide(kind: Action) {
    setPending(true)
    setError(null)
    const result =
      kind === "approve"
        ? await callEndpoint(approveScheduleRequest, { params: { id: request.id } })
        : await callEndpoint(rejectScheduleRequest, { params: { id: request.id }, body: { note } })
    setPending(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast.success(kind === "approve" ? "Schedule updated" : "Request rejected")
    setAction(null)
    router.refresh()
  }

  return (
    <Card className="gap-0 py-0 shadow-none" data-testid="schedule-request">
      <CardContent className="space-y-3 px-[18px] py-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-semibold">{request.scholar_name}</p>
            {request.out_of_date ? <Badge variant="destructive">Out of date</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {request.kinds.map((kind) => KIND_LABEL[kind]).join(" and ")} · {weeksOf(request)} · from {request.requested_by_name ?? "someone"} on{" "}
            {formatInstantDate(request.requested_at)}
          </p>
        </div>
        <p className="text-sm">{request.reason}</p>
        <SlotDiff removed={removed} added={added} />
        {request.out_of_date ? (
          <p className="text-sm text-muted-foreground">The schedule changed after this was sent, so it can only be rejected.</p>
        ) : null}

        <Button type="button" variant="link" size="sm" className="h-auto cursor-pointer p-0" aria-expanded={showFull} onClick={() => setShowFull((v) => !v)}>
          {showFull ? "Hide full schedule" : "Show full schedule"}
        </Button>
        {showFull ? <FullSchedule slots={request.after} /> : null}

        <div className="flex flex-wrap gap-2">
          {request.out_of_date ? null : (
            <Button type="button" className="min-h-10 cursor-pointer" onClick={() => open("approve")}>
              Approve
            </Button>
          )}
          <Button type="button" variant="outline" className="min-h-10 cursor-pointer" onClick={() => open("reject")}>
            Reject
          </Button>
        </div>
      </CardContent>

      <ConfirmDialog
        open={action === "approve"}
        title={`Approve ${request.scholar_name}'s change?`}
        description={`The new schedule starts ${weeksOf(request).toLowerCase()}. Weeks before that keep the schedule they had.`}
        confirmLabel="Approve"
        pending={pending}
        error={action === "approve" ? error : null}
        onConfirm={() => void decide("approve")}
        onOpenChange={(next) => open(next ? "approve" : null)}
      />
      <ConfirmDialog
        open={action === "reject"}
        title={`Reject ${request.scholar_name}'s change?`}
        description="The schedule stays as it is. The team leader can send a new request."
        confirmLabel="Reject"
        destructive
        pending={pending}
        error={action === "reject" ? error : null}
        onConfirm={() => void decide("reject")}
        onOpenChange={(next) => open(next ? "reject" : null)}
      >
        <div className="space-y-1.5">
          <Label htmlFor={`reject-note-${request.id}`}>Note (optional)</Label>
          <textarea
            id={`reject-note-${request.id}`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={1000}
            className="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
          />
        </div>
      </ConfirmDialog>
    </Card>
  )
}

function FullSchedule({ slots }: { slots: ScheduleRequest["after"] }) {
  return (
    <div className="space-y-3 rounded-lg border p-3" data-testid="full-schedule">
      {SHIFT_KINDS.map((kind) => {
        const ofKind = slots.filter((slot) => slot.kind === kind)
        return (
          <div key={kind} className="space-y-1">
            <p className="text-sm font-medium">{KIND_LABEL[kind]}</p>
            {ofKind.length === 0 ? (
              <p className="text-sm text-muted-foreground">No shifts</p>
            ) : (
              <ul className="text-sm text-muted-foreground">
                {groupByDay(ofKind).flatMap(({ slots: day }) => day.map((slot) => <li key={formatSlot(slot)}>{formatSlot(slot)}</li>))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}
