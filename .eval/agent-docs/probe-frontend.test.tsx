// @vitest-environment jsdom
// Hidden probe for the "undo I got in" task: the details sheet offers Undo after
// "I got in", Undo calls a server action with the post id, and the sheet goes
// back to offering "I got in". Any action name is accepted.
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"

const calls = vi.hoisted(() => [] as { name: string; args: unknown[] }[])
vi.mock("@/lib/server/actions", () => {
  const fns = new Map<string, unknown>()
  const handler = {
    get: (_target: object, name: string | symbol) => {
      if (typeof name !== "string" || name === "then" || name === "__esModule") return undefined
      if (!fns.has(name)) {
        fns.set(name, async (...args: unknown[]) => {
          calls.push({ name, args })
          return { success: true as const, data: { id: 1 } }
        })
      }
      return fns.get(name)
    },
    has: () => true,
  }
  return new Proxy({}, handler)
})
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), message: vi.fn() } }))

import { OpportunitiesBoard } from "./opportunities-board"

const opportunity = {
  id: 9, title: "Incubator", organization: "Org", type: "internship", link: "https://example.com/9", description: null,
  deadline: null, deadline_rolling: false, pay_min: null, pay_max: null, pay_unit: null, location: null, work_mode: null,
  majors: [], fields: [], industries: [], class_years: [], experience_required: null, tags: [], status: "approved",
  created_at: "2026-12-01T12:00:00.000Z", posted_by_name: "Ana Lee", is_mine: false, is_expired: false, is_new: false,
  relevance: { score: 0, reasons: [], exploration: false, gated: false },
}
const board = {
  opportunities: [opportunity], pending: [], can_review: false, my_fields: [],
  preferences: { industries: [], exploring: false, skills: [], experience: null, completed: true },
}

afterEach(() => cleanup())

describe("probe", () => {
  it("D8 undo after I got in calls an action with the post id and restores I got in", async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    render(<OpportunitiesBoard board={board as any} />)
    fireEvent.click(screen.getByRole("button", { name: /Incubator/ }))
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /I got in/ }))
    })
    const reportCall = calls.find((c) => c.args.some((arg) => JSON.stringify(arg)?.includes("9")))
    expect(reportCall).toBeTruthy()
    await act(async () => {
      fireEvent.click(await screen.findByRole("button", { name: /undo/i }))
    })
    const undoCall = calls.find((c) => c.name !== reportCall!.name && c.args.some((arg) => JSON.stringify(arg)?.includes("9")))
    expect(undoCall).toBeTruthy()
    expect(await screen.findByRole("button", { name: /I got in/ })).toBeTruthy()
  })
})
