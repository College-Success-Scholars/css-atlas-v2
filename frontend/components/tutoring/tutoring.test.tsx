// @vitest-environment jsdom
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import type { MyTutoring, TimeBlock, Tutor } from "@css-atlas/shared/contracts/tutoring"

vi.mock("@/lib/server/actions", () => ({}))
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast }))

import { AvailabilityEditor } from "./availability-editor"
import { MyTutoringView } from "./my-tutoring"
import { TutorsSection } from "./tutors-section"

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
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

describe("MyTutoringView sessions", () => {
  const mine = (role: "tutor" | "scholar", scholars: string[]): MyTutoring => ({
    role,
    semester: { id: 7, name: "Fall 2026", start_date: "2026-08-31", end_date: "2026-12-18" },
    courses: ["MATH140"],
    availability: [],
    sessions: [
      { id: "s1", weekday: 5, start_time: "14:00", end_time: "15:00", tutor_name: "Jane Doe", courses: ["MATH140", "MATH141"], scholars },
    ],
  })

  it("shows a scholar the weekday, time, tutor and the tutor's courses", () => {
    render(<MyTutoringView mine={mine("scholar", [])} />)
    const section = within(screen.getByRole("region", { name: "My sessions" }))
    expect(section.getByText("Fridays · 2:00–3:00 PM")).toBeTruthy()
    expect(section.getByText("Tutor: Jane Doe")).toBeTruthy()
    expect(section.getByText("Courses: MATH140, MATH141")).toBeTruthy()
  })

  it("shows a tutor the expected scholars", () => {
    render(<MyTutoringView mine={mine("tutor", ["Ada Lovelace", "Bo Peep"])} />)
    expect(screen.getByText("Expected: Ada Lovelace, Bo Peep")).toBeTruthy()
    expect(screen.queryByText(/Tutor: /)).toBeNull()
  })

  it("says so when the caller has no weekly sessions", () => {
    render(<MyTutoringView mine={{ ...mine("tutor", []), sessions: [] }} />)
    expect(screen.getByText("You have no weekly sessions yet.")).toBeTruthy()
  })
})

describe("TutorsSection sign-up link", () => {
  const tutor = (overrides: Partial<Tutor>): Tutor => ({
    id: "t1",
    first_name: "Jane",
    last_name: "Doe",
    email: "jane.doe@umd.edu",
    courses: ["MATH140"],
    active: true,
    signed_up: false,
    ...overrides,
  })

  it("copies the sign-up link with the tutor's email prefilled", async () => {
    const writeText = vi.fn(async () => undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    render(<TutorsSection tutors={[tutor({ email: "jane+math@umd.edu" })]} canManage />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy sign-up link for Jane Doe/ }))
    })
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/auth/sign-up?email=jane%2Bmath%40umd.edu`)
    expect(toast.success).toHaveBeenCalled()
  })

  it("shows who has signed up, and hides the link button from viewers", () => {
    render(<TutorsSection tutors={[tutor({}), tutor({ id: "t2", first_name: "Sam", email: "sam@umd.edu", signed_up: true })]} canManage={false} />)
    expect(screen.getByText("Not signed up yet")).toBeTruthy()
    expect(screen.getByText("Signed up")).toBeTruthy()
    expect(screen.queryByRole("button", { name: /Copy sign-up link/ })).toBeNull()
  })
})
