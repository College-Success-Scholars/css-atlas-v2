/**
 * @file page.tsx
 * @module frontend/app/dashboard/opportunities
 *
 * The crowdsourced career opportunities board, open to everyone signed in.
 */
import { listOpportunities } from "@css-atlas/shared/contracts/opportunities";
import { OpportunitiesBoard } from "@/components/opportunities/opportunities-board";
import { callEndpoint } from "@/lib/server/api-client";

export default async function OpportunitiesPage() {
  const board = await callEndpoint(listOpportunities);
  return <OpportunitiesBoard board={board} />;
}
