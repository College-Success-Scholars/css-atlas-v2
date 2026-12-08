import { describe, expect, it } from "vitest";
import { webVitalsRoute } from "./web-vitals-route";

describe("webVitalsRoute", () => {
  it("replaces ids with :id and keeps page names", () => {
    expect(webVitalsRoute("/dashboard/mentee/123456789")).toBe("/dashboard/mentee/:id");
    expect(webVitalsRoute("/dev/profiles/3f2b1c9e-8a7d-4e6f-9b0a-1c2d3e4f5a6b")).toBe("/dev/profiles/:id");
    expect(webVitalsRoute("/dashboard/hours-benchmark")).toBe("/dashboard/hours-benchmark");
    expect(webVitalsRoute("/")).toBe("/");
  });
});
