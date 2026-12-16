import { describe, expect, it } from "vitest"
import { formatClock, formatShortDate, formatSlot, formatTimeRange, formatWeekSpan, groupByDay } from "./format"

describe("schedule formatting", () => {
  it("writes clock times in 12-hour form", () => {
    expect(formatClock("00:00")).toBe("12:00 AM")
    expect(formatClock("12:30")).toBe("12:30 PM")
    expect(formatClock("15:00")).toBe("3:00 PM")
  })

  it("shows AM/PM once when both ends share it", () => {
    expect(formatSlot({ day_of_week: 1, start_time: "15:00", end_time: "16:00" })).toBe("Mon 3:00-4:00 PM")
    expect(formatTimeRange("11:00", "13:30")).toBe("11:00 AM-1:30 PM")
    expect(formatTimeRange("09:15", "10:45")).toBe("9:15-10:45 AM")
  })

  it("labels week spans, and says onward when they run to the last week", () => {
    expect(formatWeekSpan(5, 5, 15)).toBe("Week 5")
    expect(formatWeekSpan(5, 6, 15)).toBe("Weeks 5-6")
    expect(formatWeekSpan(5, null, 15)).toBe("Week 5 onward")
    expect(formatWeekSpan(5, 15, 15)).toBe("Week 5 onward")
    expect(formatWeekSpan(15, null, 15)).toBe("Week 15")
  })

  it("groups slots by day starting Monday", () => {
    const slot = (day_of_week: number, start_time: string) => ({ kind: "front_desk" as const, day_of_week, start_time, end_time: "23:00" })
    const groups = groupByDay([slot(0, "10:00"), slot(3, "14:00"), slot(1, "15:00"), slot(1, "09:00")])
    expect(groups.map((g) => [g.day, g.slots.map((s) => s.start_time)])).toEqual([
      [1, ["09:00", "15:00"]],
      [3, ["14:00"]],
      [0, ["10:00"]],
    ])
  })

  it("formats a date without shifting it across time zones", () => {
    expect(formatShortDate("2026-12-03")).toBe("Dec 3")
  })
})
