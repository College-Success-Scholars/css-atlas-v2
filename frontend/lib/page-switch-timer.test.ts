import { describe, expect, it } from "vitest";
import { isSettled, rateSwitch } from "./page-switch-timer";

describe("isSettled", () => {
  it("waits until the new route has rendered", () => {
    expect(isSettled({ committedSinceStart: false, loading: false })).toBe(false);
  });

  it("waits while the new page still shows a loading skeleton", () => {
    expect(isSettled({ committedSinceStart: true, loading: true })).toBe(false);
  });

  it("settles once the new route has rendered with no skeleton", () => {
    expect(isSettled({ committedSinceStart: true, loading: false })).toBe(true);
  });
});

describe("rateSwitch", () => {
  it("rates against 1 s and 2.5 s", () => {
    expect(rateSwitch(900)).toBe("good");
    expect(rateSwitch(1800)).toBe("needs-improvement");
    expect(rateSwitch(4000)).toBe("poor");
  });
});
