import { describe, expect, it } from "vitest";
import { summarizeUsage } from "../services/performance.service.js";

describe("summarizeUsage", () => {
  it("counts distinct users per window and normalizes by active users", () => {
    const rows = [
      { user_id: "a", day: "2026-12-08" },
      { user_id: "a", day: "2026-12-07" },
      { user_id: "b", day: "2026-12-03" },
      { user_id: "c", day: "2026-11-28" }, // last week only: did not return
      { user_id: "b", day: "2026-11-30" }, // last week and this week: returned
      { user_id: "d", day: "2026-11-12" }, // inside 28 days
    ];
    expect(summarizeUsage(rows, "2026-12-08", 10)).toEqual({
      dau: 1,
      wau: 2,
      mau: 4,
      roster: 10,
      adoption: 0.2,
      stickiness: 0.25,
      weeklyRetention: 0.5,
    });
  });

  it("returns null ratios when there is nothing to divide by", () => {
    expect(summarizeUsage([], "2026-12-08", 0)).toMatchObject({ adoption: null, stickiness: null, weeklyRetention: null });
  });
});
