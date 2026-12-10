import { describe, expect, it } from "vitest";
import { isSettled, rateSwitch } from "./page-switch-timer";

describe("isSettled", () => {
  const memo = { from: "/dashboard/memo?week=12", target: "/dashboard/memo?week=11" };

  it("waits while the old page is still showing", () => {
    expect(isSettled({ ...memo, href: memo.from, loading: false })).toBe(false);
  });

  it("waits while the new page still shows a loading skeleton", () => {
    expect(isSettled({ ...memo, href: memo.target, loading: true })).toBe(false);
  });

  it("settles once the new page shows with no skeleton", () => {
    expect(isSettled({ ...memo, href: memo.target, loading: false })).toBe(true);
  });

  it("settles on a redirect to a different page", () => {
    expect(isSettled({ ...memo, href: "/auth/login", loading: false })).toBe(true);
  });
});

describe("rateSwitch", () => {
  it("rates against 1 s and 2.5 s", () => {
    expect(rateSwitch(900)).toBe("good");
    expect(rateSwitch(1800)).toBe("needs-improvement");
    expect(rateSwitch(4000)).toBe("poor");
  });
});
