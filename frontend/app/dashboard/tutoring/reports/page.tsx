import { Suspense } from "react"
import { redirect } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { canAccessWeeklyMemo } from "@/lib/auth"
import { getCurrentProfile } from "@/lib/server/queries"
import { TutoringReportsView } from "../_components/reports-view"

export const dynamic = "force-dynamic"

type PageProps = {
  searchParams: Promise<{ week?: string }>
}

/** Tutor report forms by campus week. Team leader+ only, same gate as the old Teams page. */
export default async function TutoringReportsPage({ searchParams }: PageProps) {
  if (!canAccessWeeklyMemo(await getCurrentProfile())) redirect("/dashboard/tutoring")
  const { week } = await searchParams

  return (
    <Suspense key={week ?? "current"} fallback={<Skeleton className="h-64 w-full" />}>
      <TutoringReportsView basePath="/dashboard/tutoring/reports" weekParam={week} />
    </Suspense>
  )
}
