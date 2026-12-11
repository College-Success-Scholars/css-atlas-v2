"use client"

import { Suspense } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/layout/page-header"
import { YEAR_NOT_STARTED_COPY } from "@/components/dashboard/widgets/year-not-started-state"
import { useWeeklyMemoNav } from "./weekly-memo-nav-context"
import { CampusWeekUrlNav, CAMPUS_WEEK_NAV_WIDTH_CLASS } from "@/components/data-display/campus-week-nav"
import { WeeklyMemoExportButton } from "./weekly-memo-export-button"

const TITLE = "Weekly memo"

type WeeklyMemoHeaderShellProps = {
  weekParam?: string
}

function WeeklyMemoHeaderShellContent({ weekParam }: WeeklyMemoHeaderShellProps) {
  const nav = useWeeklyMemoNav()

  if (nav.yearNotStarted) {
    return <PageHeader title={TITLE} description={YEAR_NOT_STARTED_COPY} />
  }

  return (
    <PageHeader
      title={TITLE}
      actions={
        <WeeklyMemoExportButton weekNumber={nav.weekNumber} available={nav.hydrated && nav.weekNumber !== null} />
      }
      toolbar={
        <CampusWeekUrlNav
          weekParam={weekParam}
          selectedWeek={nav.weekNumber}
          weeks={nav.availableWeeks}
          currentCampusWeek={nav.currentCampusWeek}
          basePath="/dashboard/memo"
        />
      }
    />
  )
}

export function WeeklyMemoHeaderShell({ weekParam }: WeeklyMemoHeaderShellProps) {
  return (
    <Suspense
      fallback={<PageHeader title={TITLE} toolbar={<Skeleton className={`h-9 ${CAMPUS_WEEK_NAV_WIDTH_CLASS}`} />} />}
    >
      <WeeklyMemoHeaderShellContent weekParam={weekParam} />
    </Suspense>
  )
}
