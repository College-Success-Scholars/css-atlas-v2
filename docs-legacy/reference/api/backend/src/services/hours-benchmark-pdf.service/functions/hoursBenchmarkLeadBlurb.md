[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/hours-benchmark-pdf.service](../README.md) / hoursBenchmarkLeadBlurb

# Function: hoursBenchmarkLeadBlurb()

> **hoursBenchmarkLeadBlurb**(`report`): `string`

Defined in: [backend/src/services/hours-benchmark-pdf.service.ts:102](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/hours-benchmark-pdf.service.ts#L102)

Opening summary sentence matching the reference paper.

## Parameters

### report

#### currentCampusWeek

`number` = `Schema.Number`

#### scoredWeeks

\{ `fromWeek`: `number`; `throughWeek`: `number`; \} = `...`

#### scoredWeeks.fromWeek

`number` = `Schema.Number`

#### scoredWeeks.throughWeek

`number` = `Schema.Number`

#### weekNumbers

readonly `number`[] = `...`

#### weekRangeLabel

`string` = `Schema.String`

#### dateRangeLabel

`string` = `Schema.String`

#### preparedAtLabel

`string` = `Schema.String`

#### printedAtSlug

`string` = `Schema.String`

#### summary

\{ `studentsAtOrBelow50AtLeastOnce`: `number`; `atOrBelow50Events`: `number`; `zeroPercentEvents`: `number`; `studentsMissed80AtLeastOnce`: `number`; \} = `hoursBenchmarkSummary`

#### summary.studentsAtOrBelow50AtLeastOnce

`number` = `Schema.Number`

#### summary.atOrBelow50Events

`number` = `Schema.Number`

#### summary.zeroPercentEvents

`number` = `Schema.Number`

#### summary.studentsMissed80AtLeastOnce

`number` = `Schema.Number`

#### heatmapScholars

readonly `object`[] = `...`

Scholars with at least one ≤50% week×area event (default PDF / on-screen heatmap).

#### allHeatmapScholars

readonly `object`[] = `...`

Every enrolled hour-eligible scholar for the scored weeks (all-scholars PDF).

#### byTeamLeader

readonly `object`[] = `...`

#### lowEvents

readonly `object`[] = `...`

#### tutoringByScholar

readonly `object`[] = `...`

#### tutoringByTutor

readonly `object`[] = `...`

#### tutoringByDay

readonly `object`[] = `...`

## Returns

`string`
