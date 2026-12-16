"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { DailyBoard } from "./daily-board";
import {
  filterScholarsForKind,
  formatDateHeading,
  kindLabel,
  weekdayDatesForCampusWeek,
} from "./schedule-helpers";
import { ScholarReviewModal } from "./scholar-review-modal";
import type { BoardScholar, ScheduleViewMode, SessionKind } from "./types";
import { useDayShifts } from "./use-day-shifts";
import { WeeklyBoard } from "./weekly-board";

type ScheduleViewsClientProps = {
  weekNum: number;
  scholars: ReadonlyArray<BoardScholar>;
};

/** Read-only boards. Schedule changes are requested from a scholar's Schedule card. */
export function ScheduleViewsClient({ weekNum, scholars }: ScheduleViewsClientProps) {
  const weekDates = useMemo(() => weekdayDatesForCampusWeek(weekNum), [weekNum]);

  const [viewMode, setViewMode] = useState<ScheduleViewMode>("week");
  const [kind, setKind] = useState<SessionKind>("front_desk");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [selectedScholar, setSelectedScholar] = useState<BoardScholar | null>(null);

  // A date picked in another week no longer applies; fall back to this week's Monday.
  const selectedDate =
    pickedDate && weekDates.includes(pickedDate) ? pickedDate : (weekDates[0] ?? "");

  const eligible = useMemo(() => filterScholarsForKind(scholars, kind), [scholars, kind]);
  const dayShifts = useDayShifts(scholars, kind, selectedDate);

  function goToDay(date: string) {
    setPickedDate(date);
    setViewMode("day");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          label="View"
          value={viewMode}
          options={[
            { value: "week", label: "Week" },
            { value: "day", label: "Day" },
          ]}
          onChange={(v) => setViewMode(v as ScheduleViewMode)}
        />
        <ToggleGroup
          label="Kind"
          value={kind}
          options={[
            {
              value: "front_desk",
              label: "Front Desk",
              activeClass: "bg-front-desk text-white",
            },
            {
              value: "study_session",
              label: "Study Session",
              activeClass: "bg-study text-white",
            },
          ]}
          onChange={(v) => setKind(v as SessionKind)}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {eligible.length} eligible scholar
        {eligible.length === 1 ? "" : "s"} for {kindLabel(kind)} (hour-eligible
        cohort + required minutes &gt; 0). Every week shows the schedule in effect today.
      </p>

      {viewMode === "week" ? (
        <WeeklyBoard
          scholars={eligible}
          weekDates={weekDates}
          kind={kind}
          onViewHistory={setSelectedScholar}
        />
      ) : (
        <DailyBoard
          scholars={eligible}
          blocks={dayShifts.blocks}
          kind={kind}
          loading={dayShifts.loading}
          dateLabel={selectedDate ? formatDateHeading(selectedDate) : "—"}
          weekDates={weekDates}
          selectedDate={selectedDate}
          onSelectDate={goToDay}
          onViewHistory={setSelectedScholar}
        />
      )}

      <ScholarReviewModal
        uid={selectedScholar?.uid ?? null}
        name={selectedScholar?.name ?? null}
        weekNum={weekNum}
        open={selectedScholar != null}
        onOpenChange={(open) => {
          if (!open) setSelectedScholar(null);
        }}
      />
    </div>
  );
}

function ToggleGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; activeClass?: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="inline-flex rounded-md border bg-background p-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded px-2.5 py-1 text-sm transition-colors",
              value === opt.value
                ? (opt.activeClass ?? "bg-primary text-primary-foreground")
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
