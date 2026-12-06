// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import type { Opportunity, OpportunityBoard } from "@css-atlas/shared/contracts/opportunities"
import { deadlineLabel, formatPay } from "./format"

const actions = vi.hoisted(() => ({
  createOpportunityAction: vi.fn(async () => ({ success: true as const })),
  updateOpportunityAction: vi.fn(async () => ({ success: true as const })),
  removeOpportunityAction: vi.fn(async () => ({ success: true as const })),
  approveOpportunityAction: vi.fn(async () => ({ success: true as const })),
}))
vi.mock("@/lib/server/actions", () => actions)
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import { OpportunitiesBoard } from "./opportunities-board"

const opportunity = (id: number, overrides: Partial<Opportunity> = {}): Opportunity => ({
  id,
  title: `Role ${id}`,
  organization: "Org",
  type: "internship",
  link: `https://example.com/${id}`,
  description: null,
  deadline: null,
  deadline_rolling: false,
  pay_min: null,
  pay_max: null,
  pay_unit: null,
  location: null,
  work_mode: null,
  majors: [],
  fields: [],
  class_years: [],
  tags: [],
  status: "approved",
  created_at: "2026-12-01T12:00:00.000Z",
  posted_by_name: "Ana Lee",
  is_mine: false,
  is_expired: false,
  ...overrides,
})

const board = (overrides: Partial<OpportunityBoard> = {}): OpportunityBoard => ({
  opportunities: [],
  pending: [],
  can_review: false,
  my_fields: [],
  ...overrides,
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("OpportunitiesBoard", () => {
  it("invites the first post when the board is empty", () => {
    render(<OpportunitiesBoard board={board()} />)
    expect(screen.getByText(/No opportunities yet/)).toBeTruthy()
    expect(screen.getByRole("button", { name: /Post opportunity/ })).toBeTruthy()
  })

  it("shows live posts with their link and folds expired ones behind a small toggle", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [
            opportunity(1, { title: "Open role" }),
            opportunity(2, { title: "Old role", deadline: "2026-11-01", is_expired: true }),
          ],
        })}
      />,
    )
    expect(screen.getByText("Open role")).toBeTruthy()
    expect(screen.getByRole("link", { name: /Open link/ }).getAttribute("href")).toBe("https://example.com/1")
    expect(screen.queryByText("Old role")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /Show 1 past deadline/ }))
    expect(screen.getByText("Old role")).toBeTruthy()
  })

  it("filters by search text", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [opportunity(1, { title: "NIH research", tags: ["health"] }), opportunity(2, { title: "Bank analyst" })],
        })}
      />,
    )
    fireEvent.change(screen.getByLabelText("Search opportunities"), { target: { value: "health" } })
    expect(screen.getByText("NIH research")).toBeTruthy()
    expect(screen.queryByText("Bank analyst")).toBeNull()
  })

  it("opens on the viewer's field, keeps all-majors posts, and can show every field", () => {
    render(
      <OpportunitiesBoard
        board={board({
          my_fields: ["computing"],
          opportunities: [
            opportunity(1, { title: "SWE intern", majors: ["Computing & Data"], fields: ["computing"] }),
            opportunity(2, { title: "Med school scholarship", majors: ["Life & Physical Sciences"], fields: ["life_sciences"] }),
            opportunity(3, { title: "Any-major fellowship" }),
            opportunity(4, { title: "Unmatched-major post", majors: ["Underwater Basket Weaving"], fields: [] }),
          ],
        })}
      />,
    )
    expect(screen.getByText("SWE intern")).toBeTruthy()
    expect(screen.getByText("Any-major fellowship")).toBeTruthy()
    expect(screen.queryByText("Med school scholarship")).toBeNull()
    expect(screen.queryByText("Unmatched-major post")).toBeNull()
    cleanup()

    render(
      <OpportunitiesBoard
        initialField="all"
        board={board({
          my_fields: ["computing"],
          opportunities: [
            opportunity(2, { title: "Med school scholarship", majors: ["Life & Physical Sciences"], fields: ["life_sciences"] }),
          ],
        })}
      />,
    )
    expect(screen.getByText("Med school scholarship")).toBeTruthy()
  })

  it("previews another field from the URL", () => {
    render(
      <OpportunitiesBoard
        initialField="life_sciences"
        board={board({
          my_fields: ["computing"],
          opportunities: [
            opportunity(1, { title: "SWE intern", majors: ["Computing & Data"], fields: ["computing"] }),
            opportunity(2, { title: "NIH summer research", majors: ["Life & Physical Sciences"], fields: ["life_sciences"] }),
          ],
        })}
      />,
    )
    expect(screen.getByText("NIH summer research")).toBeTruthy()
    expect(screen.queryByText("SWE intern")).toBeNull()
  })

  it("lets a team leader approve a pending post", async () => {
    render(<OpportunitiesBoard board={board({ can_review: true, pending: [opportunity(5, { status: "pending" })] })} />)
    expect(screen.getByText(/Needs review/)).toBeTruthy()
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Approve/ }))
    })
    expect(actions.approveOpportunityAction).toHaveBeenCalledWith(5)
  })

  it("shows a scholar their own post as waiting, with no approve button", () => {
    render(
      <OpportunitiesBoard board={board({ pending: [opportunity(6, { status: "pending", is_mine: true })] })} />,
    )
    expect(screen.getByText(/Waiting for review/)).toBeTruthy()
    expect(screen.queryByRole("button", { name: /Approve/ })).toBeNull()
    expect(screen.getByText("Shared by you")).toBeTruthy()
  })
})

describe("format", () => {
  it("formats pay ranges", () => {
    expect(formatPay({ pay_min: 20, pay_max: 25, pay_unit: "hourly" })).toBe("$20–$25 per hour")
    expect(formatPay({ pay_min: 5000, pay_max: null, pay_unit: "stipend" })).toBe("From $5,000 stipend")
    expect(formatPay({ pay_min: null, pay_max: null, pay_unit: "unpaid" })).toBe("Unpaid")
    expect(formatPay({ pay_min: null, pay_max: null, pay_unit: null })).toBeNull()
  })

  it("labels deadlines", () => {
    expect(deadlineLabel({ deadline: "2027-01-15", deadline_rolling: false, is_expired: false })).toBe("Due Jan 15, 2027")
    expect(deadlineLabel({ deadline: null, deadline_rolling: true, is_expired: false })).toBe("Rolling")
    expect(deadlineLabel({ deadline: null, deadline_rolling: false, is_expired: false })).toBeNull()
  })
})
