/**
 * @file page.tsx
 * @module frontend/app/dashboard/opportunities
 *
 * The crowdsourced career opportunities board, open to everyone signed in.
 */
import { listOpportunities } from "@css-atlas/shared/contracts/opportunities";
import { OpportunitiesBoard } from "@/components/opportunities/opportunities-board";
import { callEndpoint } from "@/lib/server/api-client";

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ field?: string | string[] }>
}) {
  const { field } = await searchParams
  // A failed load shows a message in the page instead of taking down the dashboard.
  const board = await callEndpoint(listOpportunities).catch(() => null);
  if (!board) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Opportunities</h1>
        <p role="alert" className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          The opportunities board couldn&apos;t load right now. Try again in a minute, and let a developer know if it
          keeps happening.
        </p>
      </div>
    );
  }
  return <OpportunitiesBoard board={board} initialField={typeof field === "string" ? field : undefined} />;
}
