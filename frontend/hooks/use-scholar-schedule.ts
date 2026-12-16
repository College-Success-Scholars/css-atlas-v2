/**
 * @file use-scholar-schedule.ts
 * @module frontend/hooks
 *
 * Loads one scholar's schedule (shifts in effect, history, pending request)
 * for the Schedule card, and reloads it after a change.
 *
 * ## What does NOT belong here
 * - How the schedule is laid out or edited, that's components/schedule
 */
"use client"

import { useEffect, useState } from "react"
import { getScholarSchedule, type ScholarSchedule } from "@css-atlas/shared/contracts/schedules"
import { callEndpoint } from "@/lib/client/api-client"

export type ScheduleLoad = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; schedule: ScholarSchedule }

/** A new scholar needs a new hook instance: the card is keyed by scholar. */
export function useScholarSchedule(scholarId: string) {
  const [state, setState] = useState<ScheduleLoad>({ status: "loading" })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const result = await callEndpoint(getScholarSchedule, { params: { uid: scholarId } })
      if (cancelled) return
      setState(result.ok ? { status: "ready", schedule: result.data } : { status: "error", message: result.error })
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [scholarId, attempt])

  /** Fetch again; the old schedule stays on screen until the new one arrives. */
  const reload = () => setAttempt((n) => n + 1)

  return { state, reload }
}
