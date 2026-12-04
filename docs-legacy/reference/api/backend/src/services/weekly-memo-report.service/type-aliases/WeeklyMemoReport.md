[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo-report.service](../README.md) / WeeklyMemoReport

# Type Alias: WeeklyMemoReport

> **WeeklyMemoReport** = `object`

Defined in: [backend/src/services/weekly-memo-report.service.ts:29](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L29)

## Properties

### weekNumber

> **weekNumber**: `number`

Defined in: [backend/src/services/weekly-memo-report.service.ts:30](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L30)

***

### weekLabel

> **weekLabel**: `string`

Defined in: [backend/src/services/weekly-memo-report.service.ts:31](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L31)

***

### dateRange

> **dateRange**: `string`

Defined in: [backend/src/services/weekly-memo-report.service.ts:32](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L32)

***

### printedAtLabel

> **printedAtLabel**: `string`

Defined in: [backend/src/services/weekly-memo-report.service.ts:33](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L33)

***

### printedAtSlug

> **printedAtSlug**: `string`

Defined in: [backend/src/services/weekly-memo-report.service.ts:34](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L34)

***

### attentionThresholdPercent

> **attentionThresholdPercent**: `number`

Defined in: [backend/src/services/weekly-memo-report.service.ts:35](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L35)

***

### snapshotCompletePercent

> **snapshotCompletePercent**: `number`

Defined in: [backend/src/services/weekly-memo-report.service.ts:36](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L36)

***

### overview

> **overview**: `object`

Defined in: [backend/src/services/weekly-memo-report.service.ts:37](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L37)

#### traffic

> **traffic**: `object`

##### traffic.thisWeek

> **thisWeek**: `number`

##### traffic.thisSemester

> **thisSemester**: `number`

##### traffic.weekly

> **weekly**: `object`[]

##### traffic.sessions

> **sessions**: `object`[]

#### frontDesk

> **frontDesk**: `object`[]

#### studySession

> **studySession**: `object`[]

#### tutoring

> **tutoring**: `object`

##### tutoring.sessionsLogged

> **sessionsLogged**: `number`

##### tutoring.noShowCount

> **noShowCount**: `number`

#### submissions

> **submissions**: `object`

##### submissions.wahf

> **wahf**: `object`

##### submissions.wahf.onTime

> **onTime**: `number`

##### submissions.wahf.late

> **late**: `number`

##### submissions.wahf.missing

> **missing**: `number`

##### submissions.tlWahf

> **tlWahf**: `object`

##### submissions.tlWahf.onTime

> **onTime**: `number`

##### submissions.tlWahf.late

> **late**: `number`

##### submissions.tlWahf.missing

> **missing**: `number`

##### submissions.wpl

> **wpl**: `object`

##### submissions.wpl.onTime

> **onTime**: `number`

##### submissions.wpl.late

> **late**: `number`

##### submissions.wpl.missing

> **missing**: `number`

##### submissions.mcf

> **mcf**: `object`

##### submissions.mcf.onTime

> **onTime**: `number`

##### submissions.mcf.late

> **late**: `number`

##### submissions.mcf.missing

> **missing**: `number`

***

### studyRoster

> **studyRoster**: [`WeeklyMemoRosterRow`](WeeklyMemoRosterRow.md)[]

Defined in: [backend/src/services/weekly-memo-report.service.ts:54](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L54)

***

### frontDeskRoster

> **frontDeskRoster**: [`WeeklyMemoRosterRow`](WeeklyMemoRosterRow.md)[]

Defined in: [backend/src/services/weekly-memo-report.service.ts:55](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L55)

***

### attention

> **attention**: `object`

Defined in: [backend/src/services/weekly-memo-report.service.ts:56](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L56)

#### wahf

> **wahf**: `object`[]

#### tlSubmissions

> **tlSubmissions**: `object`[]

#### studyCompletion

> **studyCompletion**: [`WeeklyMemoRosterRow`](WeeklyMemoRosterRow.md)[]

#### frontDeskCompletion

> **frontDeskCompletion**: [`WeeklyMemoRosterRow`](WeeklyMemoRosterRow.md)[]

#### tutoringNoShows

> **tutoringNoShows**: [`MemoPageData`](MemoPageData.md)\[`"tutorReports"`\]

#### lowGrades

> **lowGrades**: `WeeklyMemoGrade`[]

***

### tutoringByDay

> **tutoringByDay**: `object`[]

Defined in: [backend/src/services/weekly-memo-report.service.ts:64](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L64)

#### day

> **day**: `string`

#### sessions

> **sessions**: [`MemoPageData`](MemoPageData.md)\[`"tutorReports"`\]

***

### recognition

> **recognition**: `object`

Defined in: [backend/src/services/weekly-memo-report.service.ts:65](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-report.service.ts#L65)

#### high

> **high**: `WeeklyMemoGrade`[]

#### mid

> **mid**: `WeeklyMemoGrade`[]
