[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/hours-benchmark.service](../README.md) / getHoursBenchmarkReport

# Function: getHoursBenchmarkReport()

> **getHoursBenchmarkReport**(`now?`): `Promise`\<\{ `currentCampusWeek`: `number`; `scoredWeeks`: \{ `fromWeek`: `number`; `throughWeek`: `number`; \}; `weekNumbers`: readonly `number`[]; `weekRangeLabel`: `string`; `dateRangeLabel`: `string`; `preparedAtLabel`: `string`; `printedAtSlug`: `string`; `summary`: \{ `studentsAtOrBelow50AtLeastOnce`: `number`; `atOrBelow50Events`: `number`; `zeroPercentEvents`: `number`; `studentsMissed80AtLeastOnce`: `number`; \}; `heatmapScholars`: readonly `object`[]; `allHeatmapScholars`: readonly `object`[]; `byTeamLeader`: readonly `object`[]; `lowEvents`: readonly `object`[]; `tutoringByScholar`: readonly `object`[]; `tutoringByTutor`: readonly `object`[]; `tutoringByDay`: readonly `object`[]; \}\>

Defined in: [backend/src/services/hours-benchmark.service.ts:534](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/hours-benchmark.service.ts#L534)

Hours benchmark from campus week 2 through the previous week.
The current week and week 1 are ignored. Minutes come from tickets plus
scholar_week_excuses (effective = logged + excuse). Tutoring breakdowns
cover the same scored-week span.

## Parameters

### now?

`Date` = `...`

## Returns

`Promise`\<\{ `currentCampusWeek`: `number`; `scoredWeeks`: \{ `fromWeek`: `number`; `throughWeek`: `number`; \}; `weekNumbers`: readonly `number`[]; `weekRangeLabel`: `string`; `dateRangeLabel`: `string`; `preparedAtLabel`: `string`; `printedAtSlug`: `string`; `summary`: \{ `studentsAtOrBelow50AtLeastOnce`: `number`; `atOrBelow50Events`: `number`; `zeroPercentEvents`: `number`; `studentsMissed80AtLeastOnce`: `number`; \}; `heatmapScholars`: readonly `object`[]; `allHeatmapScholars`: readonly `object`[]; `byTeamLeader`: readonly `object`[]; `lowEvents`: readonly `object`[]; `tutoringByScholar`: readonly `object`[]; `tutoringByTutor`: readonly `object`[]; `tutoringByDay`: readonly `object`[]; \}\>
