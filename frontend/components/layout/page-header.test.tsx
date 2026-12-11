// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { PageHeader } from "./page-header"

describe("PageHeader", () => {
  it("keeps page actions on the title row and filters on a row of their own", () => {
    render(
      <PageHeader
        title="Weekly memo"
        description="Week 12"
        actions={<button type="button">Export PDF</button>}
        toolbar={<button type="button">Week 12</button>}
      />,
    )

    const titleRow = screen.getByRole("heading", { level: 1, name: "Weekly memo" }).parentElement!.parentElement!
    expect(titleRow.contains(screen.getByRole("button", { name: "Export PDF" }))).toBe(true)
    expect(titleRow.contains(screen.getByRole("button", { name: "Week 12" }))).toBe(false)
    expect(screen.getByText("Week 12", { selector: "p" })).toBeTruthy()
  })

  it("renders only the title when nothing else is given", () => {
    const { container } = render(<PageHeader title="Personal" />)

    expect(screen.getByRole("heading", { level: 1, name: "Personal" })).toBeTruthy()
    expect(container.querySelector("p")).toBeNull()
    expect(container.querySelectorAll("button")).toHaveLength(0)
  })
})
