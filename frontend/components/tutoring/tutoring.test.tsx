// @vitest-environment jsdom
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import type { Occurrence, TimeBlock, TutoringOverview } from "@css-atlas/shared/contracts/tutoring"

vi.mock("@/lib/server/actions", () => ({}))
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast }))

import { AvailabilityEditor } from "./availability-editor"
import { TodaySection } from "./today-section"

const occurrence = (overrides: Partial<Occurrence>): Occurrence => ({
  session_id: "s1",
  date: "2026-12-04",
  start_time: "14:00",
  end_time: "15:00",
  location: "MMH 1101",
  tutor_name: "Jane Doe",
  courses: ["MATH140", "MATH141"],
  status: "scheduled",
  cancel_reason: null,
  expected_count: 2,
  ...overrides,
})

const today = (occurrences: Occurrence[], announcement = "Tutoring today (Fri Dec 4)"): TutoringOverview["today"] => ({
  date: "2026-12-04",
  occurrences,
  announcement,
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("TodaySection", () => {
  it("lists today's sessions with tutor, time, courses, location and expected count", () => {
    render(<TodaySection today={today([occurrence({}), occurrence({ session_id: "s2", start_time: "16:00", end_time: "17:00", tutor_name: "Sam Roe", expected_count: 0, status: "cancelled", cancel_reason: "Sick" })])} />)
    expect(screen.getByText("2:00–3:00 PM")).toBeTruthy()
    expect(screen.getByText("Jane Doe")).toBeTruthy()
    expect(screen.getByText(/MATH140, MATH141 · MMH 1101 · 2 expected/)).toBeTruthy()
    expect(screen.getByText("Cancelled")).toBeTruthy()
    expect(screen.getByText(/0 expected · Sick/)).toBeTruthy()
  })

  it("copies the announcement text", async () => {
    const writeText = vi.fn(async () => undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    const announcement = "Tutoring today (Fri Dec 4)\n• 2:00–3:00 PM — Jane Doe (MATH140) — MMH 1101"
    render(<TodaySection today={today([occurrence({})], announcement)} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy announcement/ }))
    })
    expect(writeText).toHaveBeenCalledWith(announcement)
    expect(toast.success).toHaveBeenCalled()
  })

  it("says so when nothing is on today", () => {
    render(<TodaySection today={today([])} />)
    expect(screen.getByText("No tutoring sessions today.")).toBeTruthy()
  })
})

describe("AvailabilityEditor", () => {
  function Harness({ initial }: { initial: TimeBlock[] }) {
    const [blocks, setBlocks] = useState(initial)
    return (
      <>
        <AvailabilityEditor value={blocks} onChange={setBlocks} />
        <output data-testid="blocks">{JSON.stringify(blocks)}</output>
      </>
    )
  }
  const blocks = () => JSON.parse(screen.getByTestId("blocks").textContent ?? "[]") as TimeBlock[]

  it("adds a block from the weekday and time selects", () => {
    render(<Harness initial={[]} />)
    fireEvent.change(screen.getByLabelText("Day"), { target: { value: "3" } })
    fireEvent.change(screen.getByLabelText("From"), { target: { value: "10:30" } })
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "12:00" } })
    fireEvent.click(screen.getByRole("button", { name: /Add time/ }))
    expect(blocks()).toEqual([{ weekday: 3, start_time: "10:30", end_time: "12:00" }])
    const list = within(screen.getByRole("list", { name: "Weekly availability" }))
    expect(list.getByText("Wednesday")).toBeTruthy()
    expect(list.getByText("10:30 AM–12:00 PM")).toBeTruthy()
  })

  it("rejects an end time that is not after the start", () => {
    render(<Harness initial={[]} />)
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "16:00" } })
    fireEvent.click(screen.getByRole("button", { name: /Add time/ }))
    expect(blocks()).toEqual([])
    expect(screen.getByRole("alert").textContent).toMatch(/after the start/)
  })

  it("removes a block and does not add the same block twice", () => {
    render(<Harness initial={[{ weekday: 1, start_time: "16:00", end_time: "17:00" }]} />)
    fireEvent.click(screen.getByRole("button", { name: /Add time/ }))
    expect(blocks()).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: /Remove Monday/ }))
    expect(blocks()).toEqual([])
  })
})
