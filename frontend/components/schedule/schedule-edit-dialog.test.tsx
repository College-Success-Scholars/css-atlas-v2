// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const callEndpoint = vi.fn()
vi.mock("@/lib/client/api-client", () => ({ callEndpoint: (...args: unknown[]) => callEndpoint(...args) }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import { pendingFixture, scheduleFixture } from "./fixtures"
import { ScheduleEditDialog } from "./schedule-edit-dialog"

const open = (schedule = scheduleFixture()) => {
  const onSaved = vi.fn()
  render(<ScheduleEditDialog open onOpenChange={() => {}} schedule={schedule} onSaved={onSaved} onReload={() => {}} />)
  return { onSaved }
}

const sendButton = (name: "Send request" | "Save change") => screen.getAllByRole("button", { name }).at(0)! as HTMLButtonElement

afterEach(cleanup)
beforeEach(() => callEndpoint.mockReset())

describe("ScheduleEditDialog", () => {
  it("shows live totals per kind against the required minutes", () => {
    open()
    expect(screen.getByText(/FD 150 \/ 150 min/)).toBeTruthy()
    expect(screen.getByText(/SS 120 \/ 120 min/)).toBeTruthy()
  })

  it("holds a team leader to the exact total for a changed kind, and tells an approver instead", () => {
    open()
    const group = screen.getByRole("group", { name: "Front desk shift 1" })
    fireEvent.change(within(group).getByLabelText("End"), { target: { value: "15:30" } })
    expect(screen.getByText(/FD 120 \/ 150 min/)).toBeTruthy()
    expect(screen.getByText("Needs exactly 150 min/week to send.")).toBeTruthy()
    expect(sendButton("Send request").disabled).toBe(true)
  })

  it("warns an approver but lets them save", () => {
    open(scheduleFixture({ can_approve: true }))
    const group = screen.getByRole("group", { name: "Front desk shift 1" })
    fireEvent.change(within(group).getByLabelText("End"), { target: { value: "15:30" } })
    expect(screen.getByText("150 min/week required, this schedule is 120.")).toBeTruthy()
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Short week" } })
    expect(sendButton("Save change").disabled).toBe(false)
  })

  it("needs a reason, and a confirmation, before it sends", async () => {
    callEndpoint.mockResolvedValue({ ok: true, data: { status: "pending" } })
    const { onSaved } = open(scheduleFixture({ can_approve: true }))
    const group = screen.getByRole("group", { name: "Front desk shift 1" })
    fireEvent.change(within(group).getByLabelText("Start"), { target: { value: "16:00" } })
    fireEvent.change(within(group).getByLabelText("End"), { target: { value: "17:00" } })
    expect(sendButton("Save change").disabled).toBe(true)
    expect(screen.getByText("Add a reason to continue.")).toBeTruthy()

    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Class moved" } })
    fireEvent.click(sendButton("Save change"))
    expect(callEndpoint).not.toHaveBeenCalled()
    const confirm = screen.getAllByRole("dialog").at(-1)!
    fireEvent.click(within(confirm).getByRole("button", { name: "Save change" }))
    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    const body = callEndpoint.mock.calls[0]?.[1].body
    expect(body.start_week).toBe(7)
    expect(body.end_week).toBeNull()
    expect(body.reason).toBe("Class moved")
    expect(body.base_version).toBe("2026-08-20T14:00:00.000Z")
  })

  it("blocks a team leader while a request is already pending", () => {
    open(scheduleFixture({ pending: pendingFixture() }))
    expect(screen.getByText("This scholar already has a pending request.")).toBeTruthy()
    expect(sendButton("Send request").disabled).toBe(true)
  })
})
