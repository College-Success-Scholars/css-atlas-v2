"use client"

/**
 * @file matches-section.tsx
 * @module frontend/components/tutoring
 *
 * Needs and matches: each scholar's courses, the sessions that already fit
 * their schedule ("Add to session"), and the tutors whose free time overlaps
 * theirs ("Create session", prefilled).
 */
import { useTransition } from "react"
import { toast } from "sonner"
import type { ScholarMatch } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { setSessionScholarAction } from "@/lib/server/actions"
import type { SessionDraft } from "./session-dialog"

export function MatchesSection({
  matches,
  canManage,
  onCreateSession,
}: {
  matches: readonly ScholarMatch[]
  canManage: boolean
  onCreateSession: (draft: SessionDraft) => void
}) {
  const [pending, startTransition] = useTransition()

  const addToSession = (sessionId: string, uid: string) =>
    startTransition(async () => {
      const result = await setSessionScholarAction(sessionId, uid, true)
      if ("error" in result) toast.error(`Couldn't add: ${result.error}`)
      else toast.success("Added to session")
    })

  return (
    <section aria-labelledby="tutoring-matches" className="space-y-3">
      <h2 id="tutoring-matches" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Needs &amp; matches
      </h2>
      {matches.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No scholar has listed a course yet.
        </p>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Card key={match.scholar_uid} className="gap-0 py-0">
              <CardContent className="space-y-3 p-4">
                <div className="space-y-1.5">
                  <p className="font-medium">{match.name}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.courses.map((course) => (
                      <Badge key={course} variant="secondary" className="font-normal">
                        {course}
                      </Badge>
                    ))}
                  </div>
                </div>

                {match.sessions.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Sessions that fit</p>
                    <ul className="space-y-1.5">
                      {match.sessions.map((s) => (
                        <li key={s.session_id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span>
                            {s.tutor_name} · {s.reason} · {s.location}
                          </span>
                          {s.already_on ? (
                            <Badge variant="outline" className="font-normal">
                              On this session
                            </Badge>
                          ) : canManage ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="cursor-pointer"
                              disabled={pending}
                              aria-label={`Add ${match.name} to ${s.tutor_name}'s session, ${s.reason}`}
                              onClick={() => addToSession(s.session_id, match.scholar_uid)}
                            >
                              Add to session
                            </Button>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {match.tutors.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Tutors with overlapping time</p>
                    <ul className="space-y-2">
                      {match.tutors.map((t) => (
                        <li key={t.tutor_id} className="space-y-1 text-sm">
                          <p>
                            {t.tutor_name} · {t.reason}
                          </p>
                          {canManage ? (
                            <div className="flex flex-wrap gap-1.5">
                              {t.windows.map((w) => (
                                <Button
                                  key={`${w.weekday}-${w.start_time}`}
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="cursor-pointer"
                                  onClick={() =>
                                    onCreateSession({
                                      tutorId: t.tutor_id,
                                      weekday: w.weekday,
                                      start: w.start_time,
                                      end: w.end_time,
                                    })
                                  }
                                >
                                  Create session {w.start_time}–{w.end_time}
                                </Button>
                              ))}
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {match.sessions.length === 0 && match.tutors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No tutor covers these courses at a time this scholar is free.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
