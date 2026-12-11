import { notFound, redirect } from "next/navigation";

import { MenteeMonitoringClient } from "@/components/mentee-monitoring/mentee-monitoring-client";
import styles from "@/components/mentee-monitoring/mentee-review.module.css";
import { PageContainer } from "@/components/layout/page-header";
import { canAccessWeeklyMemo } from "@/lib/auth";
import { parseWeekParam } from "@/lib/format/campus-week";
import { dateToCampusWeek } from "@/lib/format/time";
import { fetchDirectoryMenteeReview } from "@/lib/server/data";
import { settle } from "@/lib/server/settle";
import { getCurrentProfile } from "@/lib/server/queries";
import type { MenteeReview } from "@/lib/types/mentee-review";

type PageProps = {
  params: Promise<{ uid: string }>;
  searchParams: Promise<{ week?: string; cohort?: string }>;
};

function parseCohortParam(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const cohort = Number(value);
  return Number.isFinite(cohort) ? cohort : null;
}

function scholarHref(uid: string, week: number | null, cohort: number | null = null) {
  const params = new URLSearchParams();
  if (week != null && week > 0) params.set("week", String(week));
  if (cohort != null) params.set("cohort", String(cohort));
  const query = params.toString();
  const path = `/dashboard/directory/${encodeURIComponent(uid)}`;
  return query ? `${path}?${query}` : path;
}

export default async function DirectoryScholarPage({ params, searchParams }: PageProps) {
  const { uid: rawUid } = await params;
  const uid = rawUid?.trim();
  if (!uid) notFound();

  const { week: weekParam, cohort: cohortParam } = await searchParams;
  const cohort = parseCohortParam(cohortParam);
  const currentCampusWeek = dateToCampusWeek(new Date());
  const requestedWeek = parseWeekParam(weekParam);

  // The current week is the ceiling: never select or fetch a future week.
  const selectedWeek =
    currentCampusWeek == null
      ? null
      : requestedWeek == null
        ? currentCampusWeek
        : Math.min(requestedWeek, currentCampusWeek);
  const weekRedirect = selectedWeek != null && selectedWeek !== requestedWeek;

  // Start the review before the access check; the backend authorizes it too.
  const reviewRead = weekRedirect ? null : settle(fetchDirectoryMenteeReview(uid, selectedWeek));

  const profile = await getCurrentProfile();
  // Weekly review data is team-leader+ only. Scholars keep the directory modal.
  if (!canAccessWeeklyMemo(profile)) {
    redirect("/dashboard/directory");
  }

  if (weekRedirect || !reviewRead) {
    redirect(scholarHref(uid, selectedWeek, cohort));
  }

  let review: MenteeReview;
  try {
    // Tiers are temporarily disabled; keep the standard completion bands.
    review = (await reviewRead)();
  } catch (error) {
    // Not a mentee (or not visible under RLS): the directory keeps its modal.
    if (error instanceof Error && error.message === "Mentee not found") {
      notFound();
    }
    throw error;
  }

  return (
    <PageContainer className={styles.surface}>
      <MenteeMonitoringClient
        mentees={[review.mentee]}
        review={review}
        selectedWeek={selectedWeek}
        detailPath={scholarHref(uid, null, cohort)}
      />
    </PageContainer>
  );
}
