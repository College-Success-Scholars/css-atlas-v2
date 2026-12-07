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
  saveOpportunityPreferencesAction: vi.fn(async () => ({ success: true as const })),
  reportOpportunityOutcomeAction: vi.fn(async () => ({ success: true as const })),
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
  industries: [],
  class_years: [],
  experience_required: null,
  tags: [],
  status: "approved",
  created_at: "2026-12-01T12:00:00.000Z",
  posted_by_name: "Ana Lee",
  is_mine: false,
  is_expired: false,
  is_new: false,
  relevance: { score: 0, reasons: [], exploration: false, gated: false },
  ...overrides,
})

const answered = { industries: [], exploring: false, skills: [], experience: null, completed: true } as const

const board = (overrides: Partial<OpportunityBoard> = {}): OpportunityBoard => ({
  opportunities: [],
  pending: [],
  can_review: false,
  my_fields: [],
  preferences: answered,
  ...overrides,
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  window.localStorage.clear()
})

describe("OpportunitiesBoard", () => {
  it("invites the first post when the board is empty", () => {
    render(<OpportunitiesBoard board={board()} />)
    expect(screen.getByText(/No opportunities yet/)).toBeTruthy()
    expect(screen.getByRole("button", { name: /Post opportunity/ })).toBeTruthy()
  })

  it("keeps the server's relevance order and shows one reason per card", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [
            opportunity(2, { title: "Best match", relevance: { score: 7, reasons: ["CSS scholars got in before"], exploration: false, gated: false } }),
            opportunity(1, { title: "Second match" }),
          ],
        })}
      />,
    )
    const titles = screen.getAllByText(/match$/).map((node) => node.textContent)
    expect(titles).toEqual(["Best match", "Second match"])
    expect(screen.getByText("CSS scholars got in before")).toBeTruthy()
  })

  it("opens a details sheet with the apply link, and folds expired posts behind a small toggle", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [
            opportunity(1, { title: "Open role", description: "Paid summer research. Housing included." }),
            opportunity(2, { title: "Old role", deadline: "2026-11-01", is_expired: true }),
          ],
        })}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: /Open role/ }))
    expect(screen.getByRole("link", { name: /Apply or learn more/ }).getAttribute("href")).toBe("https://example.com/1")
    cleanup()

    render(
      <OpportunitiesBoard
        board={board({ opportunities: [opportunity(2, { title: "Old role", deadline: "2026-11-01", is_expired: true })] })}
      />,
    )
    expect(screen.queryByText("Old role")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /Show 1 past deadline/ }))
    expect(screen.getByText("Old role")).toBeTruthy()
  })

  it("lets a scholar report getting in from the details sheet", async () => {
    render(<OpportunitiesBoard board={board({ opportunities: [opportunity(9, { title: "Incubator" })] })} />)
    fireEvent.click(screen.getByRole("button", { name: /Incubator/ }))
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /I got in/ }))
    })
    expect(actions.reportOpportunityOutcomeAction).toHaveBeenCalledWith(9)
  })

  it("filters by search text and the New chip", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [
            opportunity(1, { title: "NIH research", tags: ["health"], is_new: true }),
            opportunity(2, { title: "Bank analyst" }),
          ],
        })}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "New (1)" }))
    expect(screen.getByText("NIH research")).toBeTruthy()
    expect(screen.queryByText("Bank analyst")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "New (1)" }))

    fireEvent.change(screen.getByLabelText("Search opportunities"), { target: { value: "bank" } })
    expect(screen.getByText("Bank analyst")).toBeTruthy()
    expect(screen.queryByText("NIH research")).toBeNull()
  })

  it("hides posts closed to the scholar's class year until they search for them", () => {
    render(
      <OpportunitiesBoard
        board={board({
          opportunities: [
            opportunity(1, { title: "Open to me" }),
            opportunity(2, { title: "Seniors only", relevance: { score: 0, reasons: [], exploration: false, gated: true } }),
          ],
        })}
      />,
    )
    expect(screen.queryByText("Seniors only")).toBeNull()
    fireEvent.change(screen.getByLabelText("Search opportunities"), { target: { value: "seniors" } })
    expect(screen.getByText("Seniors only")).toBeTruthy()
  })

  it("previews one field from the URL", () => {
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

  it("asks the profile questions until the scholar answers or dismisses them", async () => {
    render(
      <OpportunitiesBoard board={board({ preferences: { ...answered, completed: false }, opportunities: [opportunity(1)] })} />,
    )
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Not now" }))
    })
    expect(actions.saveOpportunityPreferencesAction).toHaveBeenCalledWith(expect.objectContaining({ completed: true }))
    cleanup()

    render(<OpportunitiesBoard board={board({ opportunities: [opportunity(1)] })} />)
    expect(screen.queryByRole("button", { name: "Not now" })).toBeNull()
    expect(screen.getByRole("button", { name: "Edit preferences" })).toBeTruthy()
  })

  it("prefills industries on the post form from what the poster types", () => {
    render(<OpportunitiesBoard board={board()} />)
    fireEvent.click(screen.getByRole("button", { name: /Post opportunity/ }))
    const finance = screen.getByRole("button", { name: "Finance" })
    expect(finance.getAttribute("aria-pressed")).toBe("false")
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Investment banking analyst" } })
    expect(screen.getByRole("button", { name: "Finance" }).getAttribute("aria-pressed")).toBe("true")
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
