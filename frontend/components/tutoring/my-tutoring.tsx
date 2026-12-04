"use client"

/**
 * @file my-tutoring.tsx
 * @module frontend/components/tutoring
 *
 * The tutor and scholar view: my courses, my weekly availability, and my
 * upcoming sessions for the next 14 days. A tutor can cancel a date; a scholar
 * can say "not coming" or "I'll be there".
 */
import { useState, useTransition } from "react"
import { toast } from "sonner"
import type { MyTutoring } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { saveMyTutoringAction, setAbsenceAction, setCancellationAction } from "@/lib/server/actions"
import { AvailabilityEditor } from "./availability-editor"
import { CourseInput } from "./fields"
import { formatDay, formatRange } from "./format"

export function MyTutoringView({ mine }: { mine: MyTutoring }) {
  const [courses, setCourses] = useState<string[]>([...mine.courses])
  const [availability, setAvailability] = useState([...mine.availability])
  const [pending, startTransition] = useTransition()
  const noun = mine.role === "tutor" ? "cover" : "need help with"

  const save = () =>
    startTransition(async () => {
      const result = await saveMyTutoringAction({ courses, availability })
      if ("error" in result) toast.error(`Couldn't save: ${result.error}`)
      else toast.success("Saved")
    })

  return (
    <div className="space-y-8">
      <section aria-labelledby="my-courses" className="space-y-3">
        <h2 id="my-courses" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          My courses
        </h2>
        <Label htmlFor="my-course-input" className="font-normal text-muted-foreground">
          Courses you {noun} in {mine.semester.name}
        </Label>
        <CourseInput id="my-course-input" value={courses} onChange={setCourses} />
      </section>

      <section aria-labelledby="my-availability" className="space-y-3">
        <h2 id="my-availability" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          My weekly availability
        </h2>
        <AvailabilityEditor value={availability} onChange={setAvailability} />
      </section>

      <Button type="button" className="w-full cursor-pointer sm:w-auto" disabled={pending} onClick={save}>
        {pending ? "Saving…" : "Save changes"}
      </Button>

      <UpcomingSessions mine={mine} />
    </div>
  )
}

function UpcomingSessions({ mine }: { mine: MyTutoring }) {
  const [pending, startTransition] = useTransition()

  const run = (call: () => ReturnType<typeof setCancellationAction>) =>
    startTransition(async () => {
      const result = await call()
      if ("error" in result) toast.error(`Couldn't update: ${result.error}`)
    })

  return (
    <section aria-labelledby="my-upcoming" className="space-y-3">
      <h2 id="my-upcoming" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Upcoming sessions
      </h2>
      {mine.upcoming.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          {mine.role === "tutor"
            ? "No sessions in the next 14 days."
            : "You are not on any sessions in the next 14 days. The coordinator will add you when one fits."}
        </p>
      ) : (
        <div className="space-y-3">
          {mine.upcoming.map((o) => {
            const cancelled = o.status === "cancelled"
            return (
              <Card key={`${o.session_id}-${o.date}`} className="gap-0 py-0">
                <CardContent className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      {formatDay(o.date)} · {formatRange(o.start_time, o.end_time)}
                    </p>
                    {cancelled ? <Badge variant="destructive">Cancelled</Badge> : null}
                    {o.not_coming ? <Badge variant="secondary">You said not coming</Badge> : null}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {o.tutor_name} · {o.courses.join(", ")} · {o.location}
                  </p>
                  {mine.role === "tutor" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="cursor-pointer"
                      disabled={pending}
                      onClick={() => run(() => setCancellationAction(o.session_id, o.date, !cancelled))}
                    >
                      {cancelled ? "Restore this date" : "Cancel this date"}
                    </Button>
                  ) : !cancelled ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="cursor-pointer"
                      disabled={pending}
                      onClick={() => run(() => setAbsenceAction(o.session_id, o.date, !o.not_coming))}
                    >
                      {o.not_coming ? "I'll be there" : "Not coming"}
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
