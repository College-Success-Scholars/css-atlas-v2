"use client"

/**
 * @file sessions-section.tsx
 * @module frontend/components/tutoring
 *
 * Sessions: each weekly session with its expected scholars (add and remove)
 * and archive.
 */
import { useTransition } from "react"
import { Plus, X } from "lucide-react"
import { toast } from "sonner"
import type { SessionSummary } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { archiveSessionAction, setSessionScholarAction } from "@/lib/server/actions"
import { formatRange, weekdayLabel } from "./format"

export function SessionsSection({
  sessions,
  canManage,
  onNewSession,
}: {
  sessions: readonly SessionSummary[]
  canManage: boolean
  onNewSession: () => void
}) {
  const [pending, startTransition] = useTransition()

  const run = (call: () => Promise<{ success: true } | { error: string }>, failure: string) =>
    startTransition(async () => {
      const result = await call()
      if ("error" in result) toast.error(`${failure}: ${result.error}`)
    })

  return (
    <section aria-labelledby="tutoring-sessions" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="tutoring-sessions" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Sessions
        </h2>
        {canManage ? (
          <Button type="button" size="sm" className="cursor-pointer" onClick={onNewSession}>
            <Plus className="size-4" />
            New session
          </Button>
        ) : null}
      </div>

      {sessions.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No sessions yet.
        </p>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s.id} className="gap-0 py-0">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-medium">
                      {weekdayLabel(s.weekday)}s{" "}
                      {formatRange(s.start_time, s.end_time)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {s.tutor_name} · {s.courses.join(", ")}
                    </p>
                  </div>
                  {canManage ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="cursor-pointer text-destructive"
                      disabled={pending}
                      aria-label={`Archive ${s.tutor_name}'s ${formatRange(s.start_time, s.end_time)} session`}
                      onClick={() => run(() => archiveSessionAction(s.id), "Couldn't archive")}
                    >
                      Archive
                    </Button>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">Expected scholars</p>
                  {s.scholars.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nobody matched yet. Drop-ins are welcome.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {s.scholars.map((scholar) => (
                        <li key={scholar.uid}>
                          <Badge variant="secondary" className="gap-1 pr-1 font-normal">
                            {scholar.name}
                            {canManage ? (
                              <button
                                type="button"
                                className="cursor-pointer rounded-sm p-0.5 hover:bg-background/60"
                                aria-label={`Remove ${scholar.name} from this session`}
                                disabled={pending}
                                onClick={() =>
                                  run(() => setSessionScholarAction(s.id, scholar.uid, false), "Couldn't remove")
                                }
                              >
                                <X className="size-3" />
                              </button>
                            ) : null}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
