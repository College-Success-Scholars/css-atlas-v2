"use client"

/**
 * @file my-tutoring.tsx
 * @module frontend/components/tutoring
 *
 * The tutor and scholar view: my courses, my weekly availability, and My
 * sessions: the weekly slots I am part of.
 */
import { useState, useTransition } from "react"
import { toast } from "sonner"
import type { MyTutoring } from "@css-atlas/shared/contracts/tutoring"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { saveMyTutoringAction } from "@/lib/server/actions"
import { AvailabilityEditor } from "./availability-editor"
import { CourseInput } from "./fields"
import { formatRange, weekdayLabel } from "./format"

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

      <MySessions mine={mine} />
    </div>
  )
}

function MySessions({ mine }: { mine: MyTutoring }) {
  const isTutor = mine.role === "tutor"
  return (
    <section aria-labelledby="my-sessions" className="space-y-3">
      <h2 id="my-sessions" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        My sessions
      </h2>
      {mine.sessions.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          {isTutor
            ? "You have no weekly sessions yet."
            : "You are not on any weekly sessions. The coordinator will add you when one fits."}
        </p>
      ) : (
        <div className="space-y-3">
          {mine.sessions.map((s) => (
            <Card key={s.id} className="gap-0 py-0">
              <CardContent className="space-y-1 p-4">
                <p className="font-medium">
                  {weekdayLabel(s.weekday)}s · {formatRange(s.start_time, s.end_time)}
                </p>
                {isTutor ? (
                  <p className="text-sm text-muted-foreground">
                    {s.scholars.length === 0 ? "No scholars matched yet" : `Expected: ${s.scholars.join(", ")}`}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Tutor: {s.tutor_name}</p>
                )}
                <p className="text-sm text-muted-foreground">Courses: {s.courses.join(", ")}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
