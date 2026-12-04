[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo.service](../README.md) / assembleWeeklyMemo

# Function: assembleWeeklyMemo()

> **assembleWeeklyMemo**(`data`, `asOf`): `object`

Defined in: [backend/src/services/weekly-memo.service.ts:252](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo.service.ts#L252)

Assemble the memo; `asOf` is the request time (used for "vs last <weekday>" on the current week).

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

### asOf

`Date`

## Returns

### yearNotStarted

> `readonly` **yearNotStarted**: `false`

### weekNumber

> `readonly` **weekNumber**: `number` = `Schema.Number`

### weekStartLabel

> `readonly` **weekStartLabel**: `string` = `Schema.String`

### weekEndLabel

> `readonly` **weekEndLabel**: `string` = `Schema.String`

### navigation

> `readonly` **navigation**: `object` = `weekNavigation`

#### navigation.availableWeeks

> `readonly` **availableWeeks**: readonly `number`[]

#### navigation.prevWeek

> `readonly` **prevWeek**: `number`

#### navigation.nextWeek

> `readonly` **nextWeek**: `number`

#### navigation.currentCampusWeek

> `readonly` **currentCampusWeek**: `number`

### kpis

> `readonly` **kpis**: readonly `object`[]

### teamLeaderRows

> `readonly` **teamLeaderRows**: readonly `object`[]

### scholarRows

> `readonly` **scholarRows**: readonly `object`[]

### tutoringLog

> **tutoringLog**: `object`

#### tutoringLog.badgeText

> `readonly` **badgeText**: `string` = `Schema.String`

#### tutoringLog.rightLabel

> `readonly` **rightLabel**: `string` = `Schema.String`

#### tutoringLog.tabs

> `readonly` **tabs**: readonly `object`[]

### recognitionBoard

> **recognitionBoard**: `object`

The WAHF assignment-grade census in high (90–100%), mid (70–89%) and low (below 70%) bands.

#### recognitionBoard.badgeText

> `readonly` **badgeText**: `string` = `Schema.String`

#### recognitionBoard.rightLabel

> `readonly` **rightLabel**: `string` = `Schema.String`

#### recognitionBoard.bands

> `readonly` **bands**: readonly `object`[]

### fullAttendanceDetail

> **fullAttendanceDetail**: `object`

Attendance detail: minutes-based Front desk / Study session completion, plus overall WAHF counts.

#### fullAttendanceDetail.rightLabel

> `readonly` **rightLabel**: `string` = `Schema.String`

#### fullAttendanceDetail.wahfCensus

> `readonly` **wahfCensus**: `object` = `wahfCensusSummary`

#### fullAttendanceDetail.wahfCensus.onTime

> `readonly` **onTime**: `number` = `Schema.Number`

#### fullAttendanceDetail.wahfCensus.late

> `readonly` **late**: `number` = `Schema.Number`

#### fullAttendanceDetail.wahfCensus.missing

> `readonly` **missing**: `number` = `Schema.Number`

#### fullAttendanceDetail.tabs

> `readonly` **tabs**: readonly `object`[]
