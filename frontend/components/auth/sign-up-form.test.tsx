import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/supabase/client", () => ({ createClient: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))

import { SignUpForm } from "./sign-up-form"

describe("SignUpForm", () => {
  it("prefills the email from a sign-up link", () => {
    expect(renderToStaticMarkup(<SignUpForm defaultEmail="jane.doe@umd.edu" />)).toContain('value="jane.doe@umd.edu"')
  })

  it("starts with an empty email otherwise", () => {
    expect(renderToStaticMarkup(<SignUpForm />)).toContain('value=""')
  })
})
