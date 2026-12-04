[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / getMemoPageData

# Function: getMemoPageData()

> **getMemoPageData**(`weekNum`): `Promise`\<\{ `scholars`: [`MemoScholarAttendanceRow`](../type-aliases/MemoScholarAttendanceRow.md)[]; `teamLeaders`: `object`[]; `pieData`: \{ `cohort2024`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; `cohort2025`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; \}; `formCompletionOverall`: \{ `wahfCompleted`: `number`; `wahfRequired`: `number`; `wahfLateCount`: `number`; `mcfCompleted`: `number`; `mcfRequired`: `number`; `mcfLateCount`: `number`; `wplCompleted`: `number`; `wplRequired`: `number`; `wplLateCount`: `number`; \}; `completedStudy`: `object`[]; `completedFd`: `object`[]; `trafficWeeklyData`: `object`[]; `trafficEntryCountForSelectedWeek`: `number`; `trafficComparableLastWeekCount`: `number`; `trafficSessions`: `object`[]; `tutorReports`: `object`[]; `teamLeaderFormStats`: `object`[]; `gradeBreakdown`: [`MemoGradeBreakdown`](../type-aliases/MemoGradeBreakdown.md); `wahfDonut`: \{ `total`: `number`; `completeCount`: `number`; `lateCount`: `number`; `percentComplete`: `number`; \}; `weekLabel`: `string`; `currentCampusWeek`: `number`; `selectedWeekNumber`: `number`; \}\>

Defined in: [backend/src/services/memo-page.service.ts:309](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L309)

Build the complete weekly memo page data for a given campus week.

Flow:
1. Resolve the campus week date range and prepare query boundaries.
2. Fetch all data sources in parallel:
   - campus-week attendance (tickets + scholar_week_excuses), completed sessions,
     trafficWeeklyData, trafficEntryCount, same-weekday last-week traffic count, trafficSessions,
     teamLeaders, mentor_mentee → TL names, mcf/whaf/wpl form logs (with late flags),
     tutorReportLogs.
3. Parse assignment grades from the latest WHAF per submitter (scholars and
   team leaders) into a grade breakdown (high ≥90%, mid 70-89%, low <70%)
   so resubmits do not duplicate.
4. Compute WHAF submission donut stats for enrolled eligible scholars (submitted, late).
5. Build team leader form stats (MCF/WHAF/WPL completion per TL).
6. Aggregate form completion totals across all team leaders.
7. Build scholar rows: merge FD/SS compute-on-read minutes + excuses with
   roster requirements, compute completion percentages, attach WAHF status
   and latest form-log submitted-at from form logs, attach team-leader name
   from mentor_mentee (or "Unassigned"), and track cohort-level stats for
   pie charts (2024 vs 2025).
8. Build team leader MCF rows: per-TL MCF count, late flag, latest date.
9. Resolve tutor report scholar names (`n/a` and `111111111` are empty sessions) and derive day-of-week. Probe uid `test` is already omitted by the tutor-report read.
10. Return everything as a single object for the frontend to render.

## Parameters

### weekNum

`number`

## Returns

`Promise`\<\{ `scholars`: [`MemoScholarAttendanceRow`](../type-aliases/MemoScholarAttendanceRow.md)[]; `teamLeaders`: `object`[]; `pieData`: \{ `cohort2024`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; `cohort2025`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; \}; `formCompletionOverall`: \{ `wahfCompleted`: `number`; `wahfRequired`: `number`; `wahfLateCount`: `number`; `mcfCompleted`: `number`; `mcfRequired`: `number`; `mcfLateCount`: `number`; `wplCompleted`: `number`; `wplRequired`: `number`; `wplLateCount`: `number`; \}; `completedStudy`: `object`[]; `completedFd`: `object`[]; `trafficWeeklyData`: `object`[]; `trafficEntryCountForSelectedWeek`: `number`; `trafficComparableLastWeekCount`: `number`; `trafficSessions`: `object`[]; `tutorReports`: `object`[]; `teamLeaderFormStats`: `object`[]; `gradeBreakdown`: [`MemoGradeBreakdown`](../type-aliases/MemoGradeBreakdown.md); `wahfDonut`: \{ `total`: `number`; `completeCount`: `number`; `lateCount`: `number`; `percentComplete`: `number`; \}; `weekLabel`: `string`; `currentCampusWeek`: `number`; `selectedWeekNumber`: `number`; \}\>
