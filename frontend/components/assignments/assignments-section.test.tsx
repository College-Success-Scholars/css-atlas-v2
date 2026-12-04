// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import type { Assignment, AssignmentList } from "@css-atlas/shared/contracts/assignments"
import { formatDueDate, formatTeam } from "./format"

const actions = vi.hoisted(() => ({
  setAssignmentCompletionAction: vi.fn(async () => ({ success: true as const })),
  createAssignmentAction: vi.fn(async () => ({ success: true as const })),
  updateAssignmentAction: vi.fn(async () => ({ success: true as const })),
  archiveAssignmentAction: vi.fn(async () => ({ success: true as const })),
}))
vi.mock("@/lib/server/actions", () => actions)
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import { AssignmentsSection } from "./assignments-section"

const assignment = (id: string, overrides: Partial<Assignment> = {}): Assignment => ({
  id,
  title: `Form ${id}`,
  form_url: `https://forms.gle/${id}`,
  message: null,
  due_date: null,
  audience_teams: [],
  created_at: "2026-12-01T12:00:00.000Z",
  is_past_due: false,
  assigned_to_me: true,
  completed: false,
  ...overrides,
})

const list = (assignments: Assignment[], overrides: Partial<AssignmentList> = {}): AssignmentList => ({
  assignments,
  can_manage: false,
  available_teams: [],
  ...overrides,
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("AssignmentsSection for a team leader", () => {
  it("renders nothing when they have no assignments", () => {
    const { container } = render(<AssignmentsSection list={list([])} />)
    expect(container.innerHTML).toBe("")
  })

  it("shows open items with a link to the form and a past-due label, and folds done items away", () => {
    render(
      <AssignmentsSection
        list={list([
          assignment("gala", { title: "Gala sign-up", due_date: "2026-12-03", is_past_due: true }),
          assignment("retreat", { title: "Winter retreat", completed: true }),
        ])}
      />,
    )
    expect(screen.getByText("Gala sign-up")).toBeTruthy()
    expect(screen.getByText(/Past due/)).toBeTruthy()
    expect(screen.getByRole("link", { name: /Open form/ }).getAttribute("href")).toBe("https://forms.gle/gala")
    expect(screen.queryByText("Winter retreat")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Show 1 done" }))
    expect(screen.getByText("Winter retreat")).toBeTruthy()
  })

  it("checks an item off through the server action", async () => {
    render(<AssignmentsSection list={list([assignment("gala", { title: "Gala sign-up" })])} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", { name: 'Mark "Gala sign-up" as done' }))
    })
    expect(actions.setAssignmentCompletionAction).toHaveBeenCalledWith("gala", true)
  })

  it("offers no create or manage controls", () => {
    render(<AssignmentsSection list={list([assignment("gala")])} />)
    expect(screen.queryByRole("button", { name: /New assignment/ })).toBeNull()
    expect(screen.queryByRole("button", { name: /Manage/ })).toBeNull()
  })
})

describe("AssignmentsSection for a manager", () => {
  it("shows every assignment with its audience, and no checkbox on ones not aimed at them", () => {
    render(
      <AssignmentsSection
        list={list(
          [
            assignment("all", { title: "Gala sign-up" }),
            assignment("db", { title: "DB survey", audience_teams: ["database"], assigned_to_me: false }),
          ],
          { can_manage: true, available_teams: ["database", "eboard"] },
        )}
      />,
    )
    expect(screen.getByText("All TLs")).toBeTruthy()
    expect(screen.getByText("Database")).toBeTruthy()
    expect(screen.getAllByRole("checkbox")).toHaveLength(1)
    expect(screen.getByRole("button", { name: /New assignment/ })).toBeTruthy()
  })

  it("explains the empty state", () => {
    render(<AssignmentsSection list={list([], { can_manage: true })} />)
    expect(screen.getByText(/No active assignments/)).toBeTruthy()
  })
})

describe("format", () => {
  it("formats a due date without shifting the day", () => {
    expect(formatDueDate("2026-12-10")).toBe("Thu, Dec 10")
  })

  it("labels teams", () => {
    expect(formatTeam("database")).toBe("Database")
    expect(formatTeam("eboard")).toBe("E-Board")
    expect(formatTeam("front-desk")).toBe("Front Desk")
  })
})
