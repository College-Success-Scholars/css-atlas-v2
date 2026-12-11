// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { TeamLeaderPerformanceRow } from "@css-atlas/shared/contracts/memo"
import { MissingFormsSection, missingFormsRows } from "./missing-forms-section"

const row = (overrides: Partial<TeamLeaderPerformanceRow>): TeamLeaderPerformanceRow => ({
  leaderName: "Ada Lovelace",
  mcf: "on-time",
  wpl: "on-time",
  wahf: "on-time",
  menteesOk: "yes",
  hasNoMentee: false,
  ...overrides,
})

describe("missingFormsRows", () => {
  it("lists only leaders who owe a form, most forms first, and treats late as submitted", () => {
    const rows = missingFormsRows([
      row({ leaderName: "Done Dana" }),
      row({ leaderName: "Late Lee", wahf: "late", wpl: "submitted" }),
      row({ leaderName: "Bea One", wpl: "missing" }),
      row({ leaderName: "Cal Two", wahf: "missing", mcf: "incomplete" }),
    ])

    expect(rows).toEqual([
      { leaderName: "Cal Two", forms: [{ form: "WAHF", incomplete: false }, { form: "MCF", incomplete: true }] },
      { leaderName: "Bea One", forms: [{ form: "WPL", incomplete: false }] },
    ])
  })

  it("never asks for an MCF from a leader with no mentees", () => {
    expect(missingFormsRows([row({ mcf: "missing", hasNoMentee: true })])).toEqual([])
  })
})

describe("MissingFormsSection", () => {
  it("names each leader with a chip per missing form", () => {
    render(<MissingFormsSection rows={[row({ wpl: "missing", mcf: "incomplete" })]} inProgress={false} />)

    expect(screen.getByText("Missing forms")).toBeTruthy()
    expect(screen.getByText("Ada Lovelace")).toBeTruthy()
    expect(screen.getByText("WPL")).toBeTruthy()
    expect(screen.getByText("MCF incomplete")).toBeTruthy()
    expect(screen.getByText("1 team leader")).toBeTruthy()
  })

  it("calls the list 'Not in yet' while the week is still running", () => {
    render(<MissingFormsSection rows={[row({ wahf: "missing" })]} inProgress />)

    expect(screen.getByText("Not in yet")).toBeTruthy()
  })

  it("says so plainly when every form is in", () => {
    render(<MissingFormsSection rows={[row({})]} inProgress />)

    expect(screen.getByText("Missing forms")).toBeTruthy()
    expect(screen.getByText("All team leader forms are in.")).toBeTruthy()
  })
})
