// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const callEndpoint = vi.fn()
const refresh = vi.fn()
vi.mock("@/lib/client/api-client", () => ({ callEndpoint: (...args: unknown[]) => callEndpoint(...args) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import { requestFixture } from "./fixtures"
import { ScheduleRequestsSection } from "./schedule-requests-section"

afterEach(cleanup)
beforeEach(() => {
  callEndpoint.mockReset()
  refresh.mockReset()
})

describe("ScheduleRequestsSection", () => {
  it("shows what would change and the full schedule on request", () => {
    render(<ScheduleRequestsSection list={{ requests: [requestFixture()] }} />)
    const diff = screen.getByRole("list", { name: "Shift changes" })
    expect(within(diff).getByText("Mon 3:00-4:00 PM")).toBeTruthy()
    expect(within(diff).getByText("Mon 4:00-5:00 PM")).toBeTruthy()
    expect(within(diff).queryByText("Wed 10:00-11:30 AM")).toBeNull()
    expect(screen.getByText("Class moved to Monday afternoon")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Show full schedule" }))
    expect(within(screen.getByTestId("full-schedule")).getByText("Wed 10:00-11:30 AM")).toBeTruthy()
  })

  it("asks before approving, then approves", async () => {
    callEndpoint.mockResolvedValue({ ok: true, data: {} })
    render(<ScheduleRequestsSection list={{ requests: [requestFixture()] }} />)
    fireEvent.click(screen.getByRole("button", { name: "Approve" }))
    expect(callEndpoint).not.toHaveBeenCalled()
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Approve" }))
    await waitFor(() => expect(refresh).toHaveBeenCalled())
    expect(callEndpoint).toHaveBeenCalledTimes(1)
    expect(callEndpoint.mock.calls[0]?.[1]).toEqual({ params: { id: "p-1" } })
  })

  it("sends the optional note when rejecting", async () => {
    callEndpoint.mockResolvedValue({ ok: true, data: {} })
    render(<ScheduleRequestsSection list={{ requests: [requestFixture()] }} />)
    fireEvent.click(screen.getByRole("button", { name: "Reject" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("Note (optional)"), { target: { value: "Talk to the scholar first" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Reject" }))
    await waitFor(() => expect(callEndpoint).toHaveBeenCalled())
    expect(callEndpoint.mock.calls[0]?.[1]).toEqual({ params: { id: "p-1" }, body: { note: "Talk to the scholar first" } })
  })

  it("lets an out of date request only be rejected", () => {
    render(<ScheduleRequestsSection list={{ requests: [requestFixture({ out_of_date: true })] }} />)
    expect(screen.getByText("Out of date")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull()
    expect(screen.getByRole("button", { name: "Reject" })).toBeTruthy()
  })

  it("says so when nothing is waiting", () => {
    render(<ScheduleRequestsSection list={{ requests: [] }} />)
    expect(screen.getByText("No schedule requests waiting.")).toBeTruthy()
  })

  it("keeps the dialog open and shows the error when the decision fails", async () => {
    callEndpoint.mockResolvedValue({ ok: false, error: "The schedule changed; reload" })
    render(<ScheduleRequestsSection list={{ requests: [requestFixture()] }} />)
    fireEvent.click(screen.getByRole("button", { name: "Approve" }))
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Approve" }))
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("The schedule changed"))
    expect(refresh).not.toHaveBeenCalled()
  })
})
