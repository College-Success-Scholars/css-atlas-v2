/**
 * @file use-team-leader-forms.ts
 * @module frontend/hooks
 *
 * Loads one team leader's WAHF, WPL and MCF history, plus their mentees'
 * names, for the Directory's read-only team leader popup.
 *
 * ## What does NOT belong here
 * - How the forms are graded or laid out — that's team-leader-forms-popup.tsx
 */
"use client";

import { useEffect, useState } from "react";
import { callEndpoint } from "@/lib/client/api-client";
import type { McfRow, WahfRow, WplRow } from "@/lib/types/supabase";
import { getMcfByUids, getWahfByUids, getWplByUids } from "@css-atlas/shared/contracts/form-logs";
import type { MenteeRow } from "@css-atlas/shared/contracts/mentees";
import { getScholarNames, type TeamLeaderRow } from "@css-atlas/shared/contracts/users";

export type TeamLeaderForms = { wahf: readonly WahfRow[]; wpl: readonly WplRow[]; mcf: readonly McfRow[]; mentees: ReadonlyArray<MenteeRow> };

type LoadState = { status: "loading" } | { status: "error" } | { status: "ready"; forms: TeamLeaderForms };

type TeamLeaderFormsOwner = Pick<TeamLeaderRow, "uid" | "mentee_uids">;

export function useTeamLeaderForms(teamLeader: TeamLeaderFormsOwner) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const uids = [teamLeader.uid];
      const menteeUids = teamLeader.mentee_uids ?? [];
      const [wahf, wpl, mcf, names] = await Promise.all([
        callEndpoint(getWahfByUids, { body: { uids } }),
        callEndpoint(getWplByUids, { body: { uids } }),
        callEndpoint(getMcfByUids, { body: { uids, field: "mentor_uid" } }),
        menteeUids.length ? callEndpoint(getScholarNames, { body: { uids: [...menteeUids] } }) : null,
      ]);
      if (cancelled) return;
      if (!wahf.ok || !wpl.ok || !mcf.ok) {
        setState({ status: "error" });
        return;
      }
      // A missing name only costs the label, so fall back to the UID rather than fail.
      const nameByUid = names?.ok ? names.data : {};
      const mentees: MenteeRow[] = menteeUids.map((menteeUid) => ({
        scholar_uid: menteeUid,
        first_name: nameByUid[menteeUid] ?? `UID ${menteeUid}`,
        last_name: null,
        email: null,
        fd_required: null,
        ss_required: null,
      }));
      setState({ status: "ready", forms: { wahf: wahf.data, wpl: wpl.data, mcf: mcf.data, mentees } });
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [teamLeader, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return { state, retry };
}
