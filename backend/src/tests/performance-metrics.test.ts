import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { percentile, recordRequest, resetRequestMetrics, summarizeRequests } from "../utils/request-metrics.js";
import { summarizeUsage } from "../services/performance.service.js";

describe("percentile (nearest rank)", () => {
  it("returns the smallest value with at least p of the list at or below it", () => {
    const values = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(values, 0.5)).toBe(50);
    expect(percentile(values, 0.95)).toBe(95);
    expect(percentile(values, 0.99)).toBe(99);
    expect(percentile([7], 0.95)).toBe(7);
    expect(percentile([], 0.95)).toBe(0);
  });
});

describe("summarizeRequests", () => {
  beforeEach(() => resetRequestMetrics());

  it("computes rate, 5xx error rate and percentiles inside the window only", () => {
    const now = 1_000_000_000;
    recordRequest("GET", "/api/x", 200, 999, now - 61 * 60_000); // outside a 60-minute window
    for (let i = 1; i <= 19; i++) recordRequest("GET", "/api/x", 200, i * 10, now - i * 1000);
    recordRequest("GET", "/api/x", 503, 1000, now);

    const summary = summarizeRequests(60, now);
    const route = summary.routes[0]!;
    expect(route).toMatchObject({ method: "GET", route: "/api/x", count: 20, errors5xx: 1, errorRate: 0.05 });
    expect(route.perMinute).toBeCloseTo(20 / 60);
    expect(route.p50Ms).toBe(100);
    expect(route.p95Ms).toBe(190);
    expect(summary.total.availability).toBe(0.95);
  });

  it("keeps PDF downloads out of the overall latency percentile", () => {
    const now = 5_000_000;
    recordRequest("GET", "/api/x", 200, 50, now);
    recordRequest("GET", "/api/memo/pdf", 200, 9000, now);
    const summary = summarizeRequests(60, now);
    expect(summary.total.p95Ms).toBe(50);
    expect(summary.routes.find((r) => r.route === "/api/memo/pdf")?.isDownload).toBe(true);
  });
});

describe("request logger", () => {
  beforeEach(() => resetRequestMetrics());

  it("records requests under their route pattern, and unknown paths as unmatched", async () => {
    await request(app).get("/");
    await request(app).get("/no/such/path/123");
    await request(app).get("/api/users/123");
    const routes = summarizeRequests(60, Date.now()).routes.map((r) => `${r.method} ${r.route}`);
    expect(routes).toContain("GET /");
    expect(routes).toContain("GET (unmatched)");
    expect(routes).toContain("GET /api/users/:uid");
    expect(routes.some((r) => r.includes("123"))).toBe(false);
  });
});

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
