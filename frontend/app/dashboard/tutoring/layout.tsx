import { canAccessWeeklyMemo } from "@/lib/auth"
import { getCurrentProfile } from "@/lib/server/queries"
import { TutoringTabs } from "./_components/tutoring-tabs"

/** One Tutoring page: staff get Matching and Session reports tabs; scholars and tutors see their own view. */
export default async function TutoringLayout({ children }: { children: React.ReactNode }) {
  const isManagerView = canAccessWeeklyMemo(await getCurrentProfile())

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          {isManagerView ? "Match tutors to scholars, run weekly sessions and review session reports" : "Your courses, times and sessions"}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Tutoring</h1>
      </div>
      {isManagerView ? <TutoringTabs /> : null}
      {children}
    </div>
  )
}
