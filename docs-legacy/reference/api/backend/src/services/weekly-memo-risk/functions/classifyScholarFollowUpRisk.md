[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo-risk](../README.md) / classifyScholarFollowUpRisk

# Function: classifyScholarFollowUpRisk()

> **classifyScholarFollowUpRisk**(`data`): `object`[]

Defined in: [backend/src/services/weekly-memo-risk.ts:112](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-risk.ts#L112)

## Parameters

### data

#### scholars

[`MemoScholarAttendanceRow`](../../memo-page.service/type-aliases/MemoScholarAttendanceRow.md)[]

#### teamLeaders

`object`[]

#### pieData

\{ `cohort2024`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; `cohort2025`: \{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \}; \}

#### pieData.cohort2024

\{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \} = `...`

#### pieData.cohort2024.total

`number`

#### pieData.cohort2024.fdCompleteCount

`number`

#### pieData.cohort2024.ssCompleteCount

`number`

#### pieData.cohort2024.fdPercent

`number` = `...`

#### pieData.cohort2024.ssPercent

`number` = `...`

#### pieData.cohort2025

\{ `total`: `number`; `fdCompleteCount`: `number`; `ssCompleteCount`: `number`; `fdPercent`: `number`; `ssPercent`: `number`; \} = `...`

#### pieData.cohort2025.total

`number`

#### pieData.cohort2025.fdCompleteCount

`number`

#### pieData.cohort2025.ssCompleteCount

`number`

#### pieData.cohort2025.fdPercent

`number` = `...`

#### pieData.cohort2025.ssPercent

`number` = `...`

#### formCompletionOverall

\{ `wahfCompleted`: `number`; `wahfRequired`: `number`; `wahfLateCount`: `number`; `mcfCompleted`: `number`; `mcfRequired`: `number`; `mcfLateCount`: `number`; `wplCompleted`: `number`; `wplRequired`: `number`; `wplLateCount`: `number`; \}

#### formCompletionOverall.wahfCompleted

`number` = `0`

#### formCompletionOverall.wahfRequired

`number` = `0`

#### formCompletionOverall.wahfLateCount

`number` = `0`

#### formCompletionOverall.mcfCompleted

`number` = `0`

#### formCompletionOverall.mcfRequired

`number` = `0`

#### formCompletionOverall.mcfLateCount

`number` = `0`

#### formCompletionOverall.wplCompleted

`number` = `0`

#### formCompletionOverall.wplRequired

`number` = `0`

#### formCompletionOverall.wplLateCount

`number` = `0`

#### completedStudy

`object`[]

#### completedFd

`object`[]

#### trafficWeeklyData

`object`[]

#### trafficEntryCountForSelectedWeek

`number`

#### trafficComparableLastWeekCount

`number`

#### trafficSessions

`object`[]

#### tutorReports

`object`[]

#### teamLeaderFormStats

`object`[] = `teamLeaderFormRows`

#### gradeBreakdown

[`MemoGradeBreakdown`](../../memo-page.service/type-aliases/MemoGradeBreakdown.md)

#### wahfDonut

\{ `total`: `number`; `completeCount`: `number`; `lateCount`: `number`; `percentComplete`: `number`; \}

#### wahfDonut.total

`number` = `totalUsers`

#### wahfDonut.completeCount

`number` = `whafSubmittedCount`

#### wahfDonut.lateCount

`number` = `whafLateCount`

#### wahfDonut.percentComplete

`number` = `whafPct`

#### weekLabel

`string`

#### currentCampusWeek

`number`

#### selectedWeekNumber

`number` = `weekNum`

## Returns

`object`[]
