import { MyTutoringView } from "@/components/tutoring/my-tutoring"
import { TutoringManager } from "@/components/tutoring/tutoring-manager"
import { canAccessWeeklyMemo } from "@/lib/auth"
import { getCurrentProfile } from "@/lib/server/queries"
import { getMyTutoring, getTutoringOverview } from "@/lib/server/data"

/** The message of a failed load, so the page can say why instead of crashing. */
const failure = (error: unknown) => ({ error: error instanceof Error ? error.message : "Something went wrong" })

export default async function TutoringPage() {
  const isManagerView = canAccessWeeklyMemo(await getCurrentProfile())

  const content = isManagerView
    ? await getTutoringOverview().then((overview) => ({ view: <TutoringManager overview={overview} /> }), failure)
    : await getMyTutoring().then((mine) => ({ view: <MyTutoringView mine={mine} /> }), failure)

  return "view" in content ? (
    content.view
  ) : (
    <p role="alert" className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
      Tutoring isn&apos;t available right now: {content.error}
    </p>
  )
}
