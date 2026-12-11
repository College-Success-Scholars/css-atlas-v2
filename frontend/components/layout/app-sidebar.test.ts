import { describe, expect, it } from "vitest"
import { BookOpen, BookOpenCheck, ConciergeBell } from "lucide-react"
import { getRoleBasedAdditionalNav, getRoleBasedNav } from "./sidebar-nav"
import { getRoleBasedTeams } from "./sidebar-teams"

describe("sidebar role navigation", () => {
  it("shows only the relocated Teams destinations to team leaders and developers", () => {
    for (const role of ["team-leader", "developer"] as const) {
      expect(getRoleBasedTeams(role)).toEqual([
        { name: "Front Desk", url: "/dashboard/teams/front-desk", icon: ConciergeBell },
        { name: "Study Session", url: "/dashboard/teams/study", icon: BookOpen },
        { name: "Tutoring", url: "/dashboard/tutoring", icon: BookOpenCheck },
      ])
      expect(getRoleBasedNav(role, true, true).map((item) => item.title)).not.toContain("Tutoring")
    }
  })

  it("does not show Teams or incomplete navigation to scholars", () => {
    expect(getRoleBasedTeams("scholar")).toEqual([])
  })

  it("shows a tutor Tutoring only", () => {
    expect(getRoleBasedNav("tutor", false, false).map((item) => item.url)).toEqual(["/dashboard/tutoring"])
    expect(getRoleBasedTeams("tutor")).toEqual([])
  })

  it("uses Directory rather than the legacy Roster route for eligible roles", () => {
    for (const role of ["scholar", "team-leader", "developer"] as const) {
      const items = getRoleBasedNav(role, false, false)
      expect(items).toContainEqual(expect.objectContaining({ title: "Directory", url: "/dashboard/directory" }))
      expect(items).not.toContainEqual(expect.objectContaining({ url: "/dashboard/roster" }))
    }
  })

  it("groups Room and Hours Benchmark under Additional, not Platform", () => {
    const platform = getRoleBasedNav("developer", true, true).map((item) => item.title)
    expect(platform).not.toContain("Room")
    expect(platform).not.toContain("Hours Benchmark")
    expect(getRoleBasedAdditionalNav("developer", true).map((item) => item.title)).toEqual(["Room", "Hours Benchmark", "Program Data"])
    expect(getRoleBasedAdditionalNav("team-leader", false).map((item) => item.title)).toEqual(["Room"])
    expect(getRoleBasedAdditionalNav("scholar", false)).toEqual([])
  })
})
