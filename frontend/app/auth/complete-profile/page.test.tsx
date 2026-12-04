import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getTutorInvite: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`)
  }),
}))

vi.mock("@/lib/server/queries", () => ({ getCurrentUser: mocks.getCurrentUser }))
vi.mock("@/lib/server/data", () => ({ getTutorInvite: mocks.getTutorInvite }))
vi.mock("@/lib/server/actions", () => ({ createScholarProfile: vi.fn(), createTutorProfileAction: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))

import CompleteProfilePage from "./page"

const render = async () => renderToStaticMarkup(await CompleteProfilePage())

describe("complete-profile page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getCurrentUser.mockResolvedValue({ user: { id: "u1", email: "jane.doe@umd.edu" }, profile: null })
  })

  it("shows the tutor form, prefilled with the name on file, when the email is an active tutor's", async () => {
    mocks.getTutorInvite.mockResolvedValue({ tutor: { first_name: "Jane", last_name: "Doe" } })
    const html = await render()
    expect(html).toContain("Confirm your name")
    expect(html).toContain('value="Jane"')
    expect(html).toContain('value="Doe"')
    expect(html).not.toContain("Student ID")
  })

  it("shows the scholar form for any other email", async () => {
    mocks.getTutorInvite.mockResolvedValue({ tutor: null })
    const html = await render()
    expect(html).toContain("Student ID")
    expect(html).toContain("Cohort")
    expect(html).not.toContain("Confirm your name")
  })

  it("falls back to the scholar form when the tutor lookup fails", async () => {
    mocks.getTutorInvite.mockRejectedValue(new Error("backend down"))
    expect(await render()).toContain("Student ID")
  })

  it("sends a signed-in user who already has a profile to the dashboard, and a visitor to login", async () => {
    mocks.getCurrentUser.mockResolvedValue({ user: { id: "u1", email: "a@umd.edu" }, profile: { id: "u1" } })
    await expect(render()).rejects.toThrow("redirect:/dashboard")
    mocks.getCurrentUser.mockResolvedValue(null)
    await expect(render()).rejects.toThrow("redirect:/auth/login")
  })
})
