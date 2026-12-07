/**
 * @file actions.ts
 * @module frontend/lib/server
 *
 * Next.js Server Actions for form submissions and data mutations from the frontend.
 * Server Actions marked with "use server" can be called directly from Client Components
 * and are executed securely on the server.
 *
 * ## Responsibilities
 * - Handle profile update mutations (basic info, etc.)
 * - Self-service mentee assignment add/remove (`addMentee`, `removeMentee`)
 * - Public `/traffic` kiosk check-in (`recordTrafficEntry`) — no auth, schema-validated write
 * - Teams board excuse upsert (`upsertAttendanceExcuseAction`) via backend `BACKEND_URL`
 * - Teams tutoring single-row delete (`deleteTutorReportAction`) via backend `BACKEND_URL`
 * - Tutoring: my courses and availability, tutors, tutor self sign-up, sessions, scholars via backend `BACKEND_URL`
 * - Assignments: create/edit/archive (developers) and private check-off (TL+) via backend `BACKEND_URL`
 * - Opportunities board: post/edit/remove (anyone signed in) and approve (TL+) via backend `BACKEND_URL`
 * - Validate inputs with Effect Schema (via @css-atlas/shared/contract) before writing to Supabase or calling the backend
 * - Revalidate Next.js cache paths after mutations
 *
 * ## What belongs here
 * - "use server" functions that handle form submissions or mutations
 * - Input validation schemas
 *
 * ## What does NOT belong here
 * - Data fetching (use data.ts or api-client.ts instead)
 * - Client-side logic
 * - Traffic analytics reads (auth-gated `/api/traffic` / `/dev/traffic`)
 */
"use server"

import { createClient } from "@/lib/supabase/server"
import { callEndpoint } from "@/lib/server/api-client"
import { deleteTutorReport, upsertAttendanceExcuse } from "@/lib/server/data"
import { DEV_ACTIVE_PROFILE_COOKIE, hasRoleAtLeast } from "@css-atlas/shared/auth"
import { Schema, scholarId, validate } from "@css-atlas/shared/contract"
import { upsertExcuse } from "@css-atlas/shared/contracts/attendance"
import * as assignments from "@css-atlas/shared/contracts/assignments"
import * as opportunities from "@css-atlas/shared/contracts/opportunities"
import * as tutoring from "@css-atlas/shared/contracts/tutoring"
import { createProfile } from "@css-atlas/shared/contracts/auth"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

const name = Schema.String.check(Schema.isMinLength(1), Schema.isMaxLength(100))

const basicInfoSchema = Schema.Struct({
  first_name: name,
  last_name: name,
  phone: Schema.optional(Schema.String.check(Schema.isMaxLength(20))),
})

export async function updateBasicInfo(formData: unknown) {
  const parsed = validate(basicInfoSchema, formData)
  if (!parsed.ok) {
    return { error: "Invalid input" }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id)

  if (error) return { error: error.message }

  revalidatePath("/settings")
  return { success: true }
}

const menteeUidSchema = scholarId

type MenteeMutationResult = { error: string } | { success: true }

type MenteeMutationContext =
  | { error: string }
  | {
      supabase: Awaited<ReturnType<typeof createClient>>
      user: { id: string }
    }

/**
 * Shared auth/role gate for mentee mutations. Writes are blocked while a
 * developer is acting as a test profile so the persona view never edits the
 * developer's own assignments.
 */
async function getMenteeMutationContext(): Promise<MenteeMutationContext> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" as const }

  const cookieStore = await cookies()
  if (cookieStore.get(DEV_ACTIVE_PROFILE_COOKIE)?.value) {
    return { error: "Switch to My profile to make changes." as const }
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("app_role")
    .eq("id", user.id)
    .maybeSingle()
  if (error) return { error: error.message }

  if (!hasRoleAtLeast(profile?.app_role ?? null, "team_leader")) {
    return { error: "Team leader access required" as const }
  }

  return { supabase, user } as const
}

/** Add an enrolled scholar to the caller's mentee list. */
export async function addMentee(input: unknown): Promise<MenteeMutationResult> {
  const parsed = validate(menteeUidSchema, input)
  if (!parsed.ok) return { error: "Invalid mentee" }

  const ctx = await getMenteeMutationContext()
  if ("error" in ctx) return { error: ctx.error }

  const { data: scholar, error: scholarError } = await ctx.supabase
    .from("user_roster")
    .select("uid, status, program_role")
    .eq("uid", parsed.data)
    .maybeSingle()
  if (scholarError) return { error: scholarError.message }

  if (
    !scholar ||
    (scholar.status ?? "").toLowerCase() !== "enrolled" ||
    (scholar.program_role ?? "").toLowerCase() !== "scholar"
  ) {
    return { error: "Select an enrolled scholar." }
  }

  const { error } = await ctx.supabase.from("mentor_mentee").insert({
    mentor_id: ctx.user.id,
    mentee_uid: parsed.data,
  })
  if (error) {
    if (error.code === "23505") {
      return { error: "That scholar is already your mentee." }
    }
    return { error: error.message }
  }

  revalidatePath("/dashboard/settings")
  revalidatePath("/dashboard")
  return { success: true as const }
}

/** Remove one of the caller's mentee assignments. */
export async function removeMentee(input: unknown): Promise<MenteeMutationResult> {
  const parsed = validate(menteeUidSchema, input)
  if (!parsed.ok) return { error: "Invalid mentee" }

  const ctx = await getMenteeMutationContext()
  if ("error" in ctx) return { error: ctx.error }

  const { error } = await ctx.supabase
    .from("mentor_mentee")
    .delete()
    .eq("mentor_id", ctx.user.id)
    .eq("mentee_uid", parsed.data)
  if (error) return { error: error.message }

  revalidatePath("/dashboard/settings")
  revalidatePath("/dashboard")
  revalidatePath("/dashboard/memo")
  revalidatePath("/dashboard/mentee")
  return { success: true as const }
}

const scholarProfileSchema = Schema.Struct({
  first_name: name,
  last_name: name,
  student_id: Schema.String.check(Schema.isMinLength(1), Schema.isMaxLength(50)),
  phone_number: Schema.optional(Schema.NullOr(Schema.String.check(Schema.isMaxLength(20)))),
  cohort: Schema.Number.check(Schema.isInt(), Schema.isGreaterThan(0)),
})

export async function createScholarProfile(formData: unknown) {
  const parsed = validate(scholarProfileSchema, formData)
  if (!parsed.ok) {
    return { error: "Invalid input" }
  }

  try {
    await callEndpoint(createProfile, {
      body: { ...parsed.data, phone_number: parsed.data.phone_number ?? null },
    })
    revalidatePath("/dashboard")
    revalidatePath("/auth/complete-profile")
    return { success: true as const }
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Failed to create profile",
    }
  }
}

/** Public kiosk check-in: 9-digit UID + stay length only. */
const trafficEntrySchema = Schema.Struct({
  uid: Schema.String.check(Schema.isPattern(/^\d{9}$/)),
  duration_min: Schema.Number.check(Schema.isInt(), Schema.isBetween({ minimum: 1, maximum: 720 })),
})

/**
 * Record a foot-traffic entry from the public `/traffic` kiosk.
 * No auth required. Rejects extra fields; forces `traffic_type: "entry"`;
 * leaves `created_at` to the database default (no client-controlled timestamps).
 */
export async function recordTrafficEntry(input: unknown) {
  const parsed = validate(trafficEntrySchema, input)
  if (!parsed.ok) {
    return { error: "Invalid traffic entry" }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("traffic").insert({
    uid: parsed.data.uid,
    duration_min: parsed.data.duration_min,
    traffic_type: "entry",
  })

  if (error) {
    return { error: "Failed to submit traffic entry" }
  }

  return { success: true as const }
}

/**
 * Upsert a campus-week FD/SS excuse from the teams board.
 * Uses the server backend client (`BACKEND_URL`) so Railway does not need
 * `NEXT_PUBLIC_BACKEND_URL` inlined at image build time.
 */
export async function upsertAttendanceExcuseAction(input: unknown) {
  const parsed = validate(upsertExcuse.body, input)
  if (!parsed.ok) {
    return { error: `${parsed.field} ${parsed.message}`.trim() }
  }

  try {
    await upsertAttendanceExcuse(parsed.data)
    revalidatePath("/dashboard/teams/front-desk")
    revalidatePath("/dashboard/teams/study")
    return { success: true as const }
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Failed to save excuse",
    }
  }
}

const tutorReportIdSchema = Schema.Number.check(Schema.isInt(), Schema.isGreaterThan(0))

/** Delete one tutor report from the Tutoring page session reports (TL+; RLS enforced by the backend JWT client). */
export async function deleteTutorReportAction(id: unknown) {
  const parsed = validate(tutorReportIdSchema, id)
  if (!parsed.ok) {
    return { error: "Invalid input" }
  }

  try {
    await deleteTutorReport(parsed.data)
    revalidatePath("/dashboard/tutoring/reports")
    revalidatePath("/dashboard/memo")
    revalidatePath("/dashboard/mentee")
    return { success: true as const }
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Failed to remove tutoring session",
    }
  }
}

// ---------------------------------------------------------------------------
// Assignments (Personal page)
// ---------------------------------------------------------------------------

type ActionResult = { success: true } | { error: string }

/** Runs one backend call, then revalidates. A thrown error becomes `{ error }`. */
async function runBackendCall(
  call: () => Promise<unknown>,
  fallback: string,
  revalidate: () => void,
): Promise<ActionResult> {
  try {
    await call()
    revalidate()
    return { success: true }
  } catch (e) {
    return { error: e instanceof Error ? e.message : fallback }
  }
}

/** Runs one assignment call, then refreshes the Personal page and the nav count. */
const runAssignmentCall = (call: () => Promise<unknown>, fallback: string) =>
  runBackendCall(call, fallback, () => revalidatePath("/dashboard", "layout"))

function invalid(parsed: { field: string; message: string }): ActionResult {
  return { error: `${parsed.field} ${parsed.message}`.trim() }
}

/** Create an assignment (developers, which includes the Program Coordinator). */
export async function createAssignmentAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(assignments.createAssignment.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runAssignmentCall(
    () => callEndpoint(assignments.createAssignment, { body: parsed.data }),
    "Failed to create assignment",
  )
}

const assignmentIdInput = Schema.Struct({ id: assignments.assignmentId })

/** Replace an assignment's fields. */
export async function updateAssignmentAction(id: unknown, input: unknown): Promise<ActionResult> {
  const parsedId = validate(assignmentIdInput, { id })
  if (!parsedId.ok) return invalid(parsedId)
  const parsed = validate(assignments.updateAssignment.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runAssignmentCall(
    () => callEndpoint(assignments.updateAssignment, { params: parsedId.data, body: parsed.data }),
    "Failed to save assignment",
  )
}

/** Hide an assignment from everyone. */
export async function archiveAssignmentAction(id: unknown): Promise<ActionResult> {
  const parsedId = validate(assignmentIdInput, { id })
  if (!parsedId.ok) return invalid(parsedId)
  return runAssignmentCall(
    () => callEndpoint(assignments.archiveAssignment, { params: parsedId.data }),
    "Failed to archive assignment",
  )
}

/** Check an assignment off, or uncheck it, for the signed-in team leader only. */
export async function setAssignmentCompletionAction(id: unknown, completed: unknown): Promise<ActionResult> {
  const parsedId = validate(assignmentIdInput, { id })
  if (!parsedId.ok) return invalid(parsedId)
  const parsed = validate(assignments.setAssignmentCompletion.body, { completed })
  if (!parsed.ok) return invalid(parsed)
  return runAssignmentCall(
    () => callEndpoint(assignments.setAssignmentCompletion, { params: parsedId.data, body: parsed.data }),
    "Failed to update assignment",
  )
}

// ---------------------------------------------------------------------------
// Tutoring
// ---------------------------------------------------------------------------

/** Runs one tutoring call, then refreshes the Tutoring page. */
const runTutoringCall = (call: () => Promise<unknown>, fallback: string) =>
  runBackendCall(call, fallback, () => revalidatePath("/dashboard/tutoring"))

/** Replace the signed-in tutor's or scholar's courses and weekly availability. */
export async function saveMyTutoringAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(tutoring.putMyTutoring.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runTutoringCall(() => callEndpoint(tutoring.putMyTutoring, { body: parsed.data }), "Failed to save")
}

/** Create the signed-in tutor's own profile from the name they confirmed. */
export async function createTutorProfileAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(tutoring.createTutorProfile.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runBackendCall(
    () => callEndpoint(tutoring.createTutorProfile, { body: parsed.data }),
    "Failed to create profile",
    () => {
      revalidatePath("/dashboard")
      revalidatePath("/auth/complete-profile")
    },
  )
}

export async function createTutorAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(tutoring.createTutor.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runTutoringCall(() => callEndpoint(tutoring.createTutor, { body: parsed.data }), "Failed to add tutor")
}

export async function updateTutorAction(id: unknown, input: unknown): Promise<ActionResult> {
  const parsedId = validate(tutoring.updateTutor.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  const parsed = validate(tutoring.updateTutor.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runTutoringCall(
    () => callEndpoint(tutoring.updateTutor, { params: parsedId.data, body: parsed.data }),
    "Failed to save tutor",
  )
}

export async function createSessionAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(tutoring.createSession.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runTutoringCall(() => callEndpoint(tutoring.createSession, { body: parsed.data }), "Failed to create session")
}

export async function archiveSessionAction(id: unknown): Promise<ActionResult> {
  const parsedId = validate(tutoring.archiveSession.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  return runTutoringCall(
    () => callEndpoint(tutoring.archiveSession, { params: parsedId.data, body: { archived: true } }),
    "Failed to archive session",
  )
}

/** Add (`present` true) or remove an expected scholar on a session. */
export async function setSessionScholarAction(id: unknown, uid: unknown, present: boolean): Promise<ActionResult> {
  const parsed = validate(tutoring.addSessionScholar.params, { id, uid })
  if (!parsed.ok) return invalid(parsed)
  return runTutoringCall(
    () => callEndpoint(present ? tutoring.addSessionScholar : tutoring.removeSessionScholar, { params: parsed.data }),
    "Failed to update the session",
  )
}

// ---------------------------------------------------------------------------
// Opportunities board
// ---------------------------------------------------------------------------

/** Runs one opportunities call, then refreshes the board. */
const runOpportunityCall = (call: () => Promise<unknown>, fallback: string) =>
  runBackendCall(call, fallback, () => revalidatePath("/dashboard/opportunities"))

/** Post an opportunity: live at once for a team leader, held for review otherwise. */
export async function createOpportunityAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(opportunities.createOpportunity.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runOpportunityCall(
    () => callEndpoint(opportunities.createOpportunity, { body: parsed.data }),
    "Failed to post opportunity",
  )
}

/** Edit your own post. */
export async function updateOpportunityAction(id: unknown, input: unknown): Promise<ActionResult> {
  const parsedId = validate(opportunities.updateOpportunity.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  const parsed = validate(opportunities.updateOpportunity.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runOpportunityCall(
    () => callEndpoint(opportunities.updateOpportunity, { params: parsedId.data, body: parsed.data }),
    "Failed to save opportunity",
  )
}

/** Remove a post (soft delete). For a team leader on a pending post, this is a rejection. */
export async function removeOpportunityAction(id: unknown): Promise<ActionResult> {
  const parsedId = validate(opportunities.removeOpportunity.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  return runOpportunityCall(
    () => callEndpoint(opportunities.removeOpportunity, { params: parsedId.data }),
    "Failed to remove opportunity",
  )
}

/** Approve a pending post (team leaders). */
export async function approveOpportunityAction(id: unknown): Promise<ActionResult> {
  const parsedId = validate(opportunities.approveOpportunity.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  return runOpportunityCall(
    () => callEndpoint(opportunities.approveOpportunity, { params: parsedId.data }),
    "Failed to approve opportunity",
  )
}

/** Save the caller's answers to the board's questions; the board re-ranks. */
export async function saveOpportunityPreferencesAction(input: unknown): Promise<ActionResult> {
  const parsed = validate(opportunities.saveOpportunityPreferences.body, input)
  if (!parsed.ok) return invalid(parsed)
  return runOpportunityCall(
    () => callEndpoint(opportunities.saveOpportunityPreferences, { body: parsed.data }),
    "Failed to save your answers",
  )
}

/** "I got in": adds the post's organization to the program's track record. */
export async function reportOpportunityOutcomeAction(id: unknown): Promise<ActionResult> {
  const parsedId = validate(opportunities.reportOpportunityOutcome.params, { id })
  if (!parsedId.ok) return invalid(parsedId)
  return runOpportunityCall(
    () => callEndpoint(opportunities.reportOpportunityOutcome, { params: parsedId.data }),
    "Failed to record that",
  )
}
