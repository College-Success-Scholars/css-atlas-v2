"use client"

/**
 * @file tutoring-manager.tsx
 * @module frontend/components/tutoring
 *
 * The coordinator view, in the order the coordinator works: Today, Needs &
 * matches, Sessions, Tutors, Coverage. Team leaders see the same sections
 * without action buttons (`can_manage` is false).
 */
import { useState } from "react"
import type { TutoringOverview } from "@css-atlas/shared/contracts/tutoring"
import { CoverageSection } from "./coverage-section"
import { MatchesSection } from "./matches-section"
import { SessionDialog, type SessionDraft } from "./session-dialog"
import { SessionsSection } from "./sessions-section"
import { TodaySection } from "./today-section"
import { TutorsSection } from "./tutors-section"

export function TutoringManager({ overview }: { overview: TutoringOverview }) {
  const [draft, setDraft] = useState<SessionDraft | null>(null)
  // A fresh form state each time the dialog opens.
  const [formKey, setFormKey] = useState(0)
  const openSession = (next: SessionDraft) => {
    setFormKey((k) => k + 1)
    setDraft(next)
  }

  return (
    <div className="space-y-8">
      <TodaySection today={overview.today} />
      <MatchesSection matches={overview.matches} canManage={overview.can_manage} onCreateSession={openSession} />
      <SessionsSection sessions={overview.sessions} canManage={overview.can_manage} onNewSession={() => openSession({})} />
      <TutorsSection tutors={overview.tutors} canManage={overview.can_manage} />
      <CoverageSection coverage={overview.coverage} />
      {overview.can_manage ? (
        <SessionDialog
          key={formKey}
          draft={draft}
          tutors={overview.tutors}
          onOpenChange={(isOpen) => !isOpen && setDraft(null)}
        />
      ) : null}
    </div>
  )
}
