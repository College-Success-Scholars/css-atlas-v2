// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { TeamLeaderDashboard } from "./team-leader-dashboard"

describe("TeamLeaderDashboard", () => {
  it("leads with My forms and My mentees for mentee-enabled users", () => {
    render(<TeamLeaderDashboard firstName=" Ada " showMentees openAssignmentCount={2} />)

    expect(screen.getByRole("heading", { level: 1, name: "Welcome back, Ada" })).toBeTruthy()
    const forms = screen.getByRole("link", { name: /My forms/ })
    expect(forms.getAttribute("href")).toBe("/dashboard/personal")
    expect(forms.textContent).toContain("2 open assignments")
    expect(screen.getByRole("link", { name: /My mentees/ }).getAttribute("href")).toBe("/dashboard/mentee")
    expect(screen.queryByRole("link", { name: /Room Monitoring|Weekly Memo/ })).toBeNull()
  })

  it("uses the generic heading and omits My mentees without access", () => {
    render(<TeamLeaderDashboard firstName="  " />)

    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeTruthy()
    expect(screen.queryByRole("link", { name: /My mentees/ })).toBeNull()
  })

  it("shows what's coming up, linking to the RSVP form and to all events", () => {
    render(
      <TeamLeaderDashboard
        comingUp={[
          {
            key: "event:1",
            title: "Alumni Panel",
            when: "Thu, Dec 10 · 6:00 PM – 8:00 PM",
            location: "Marie Mount Hall 1400",
            href: "https://forms.gle/abc123",
            rsvpBy: "Tue, Dec 8",
            sortKey: "2026-12-10T23:00:00.000Z",
          },
        ]}
      />,
    )

    const event = screen.getByRole("link", { name: /Alumni Panel/ })
    expect(event.getAttribute("href")).toBe("https://forms.gle/abc123")
    expect(event.textContent).toContain("Marie Mount Hall 1400")
    expect(event.textContent).toContain("RSVP by Tue, Dec 8")
    expect(screen.getByRole("link", { name: "See all" }).getAttribute("href")).toBe("/dashboard/events")
  })

  it("says so when nothing is coming up", () => {
    render(<TeamLeaderDashboard />)

    expect(screen.getByText("Nothing on the calendar in the next three months.")).toBeTruthy()
  })
})
