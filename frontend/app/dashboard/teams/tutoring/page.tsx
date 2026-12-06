import { redirect } from "next/navigation"

type PageProps = {
  searchParams: Promise<{ week?: string }>
}

/** Old Teams > Tutoring link. Session reports now live on the Tutoring page. */
export default async function TutoringTeamsRedirect({ searchParams }: PageProps) {
  const { week } = await searchParams
  redirect(week ? `/dashboard/tutoring/reports?week=${encodeURIComponent(week)}` : "/dashboard/tutoring/reports")
}
