[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/hours-benchmark.service](../README.md) / assembleHoursBenchmark

# Function: assembleHoursBenchmark()

> **assembleHoursBenchmark**(`scholars`, `currentCampusWeek`, `now?`): `object`

Defined in: [backend/src/services/hours-benchmark.service.ts:374](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/hours-benchmark.service.ts#L374)

Enrolled hour-eligible scholars with FD/SS completion for scored weeks.
`heatmapScholars` keeps only ≤50% rows; `allHeatmapScholars` includes everyone.

## Parameters

### scholars

[`HoursBenchmarkScholarInput`](../type-aliases/HoursBenchmarkScholarInput.md)[]

### currentCampusWeek

`number`

### now?

`Date` = `...`

## Returns

### currentCampusWeek

> `readonly` **currentCampusWeek**: `number` = `Schema.Number`

### scoredWeeks

> `readonly` **scoredWeeks**: `object`

#### scoredWeeks.fromWeek

> `readonly` **fromWeek**: `number` = `Schema.Number`

#### scoredWeeks.throughWeek

> `readonly` **throughWeek**: `number` = `Schema.Number`

### weekNumbers

> `readonly` **weekNumbers**: readonly `number`[]

### weekRangeLabel

> `readonly` **weekRangeLabel**: `string` = `Schema.String`

### dateRangeLabel

> `readonly` **dateRangeLabel**: `string` = `Schema.String`

### preparedAtLabel

> `readonly` **preparedAtLabel**: `string` = `Schema.String`

### printedAtSlug

> `readonly` **printedAtSlug**: `string` = `Schema.String`

### summary

> `readonly` **summary**: `object` = `hoursBenchmarkSummary`

#### summary.studentsAtOrBelow50AtLeastOnce

> `readonly` **studentsAtOrBelow50AtLeastOnce**: `number` = `Schema.Number`

#### summary.atOrBelow50Events

> `readonly` **atOrBelow50Events**: `number` = `Schema.Number`

#### summary.zeroPercentEvents

> `readonly` **zeroPercentEvents**: `number` = `Schema.Number`

#### summary.studentsMissed80AtLeastOnce

> `readonly` **studentsMissed80AtLeastOnce**: `number` = `Schema.Number`

### heatmapScholars

> `readonly` **heatmapScholars**: readonly `object`[]

Scholars with at least one ≤50% week×area event (default PDF / on-screen heatmap).

### allHeatmapScholars

> `readonly` **allHeatmapScholars**: readonly `object`[]

Every enrolled hour-eligible scholar for the scored weeks (all-scholars PDF).

### byTeamLeader

> `readonly` **byTeamLeader**: readonly `object`[]

### lowEvents

> `readonly` **lowEvents**: readonly `object`[]

### tutoringByScholar

> `readonly` **tutoringByScholar**: readonly `object`[]

### tutoringByTutor

> `readonly` **tutoringByTutor**: readonly `object`[]

### tutoringByDay

> `readonly` **tutoringByDay**: readonly `object`[]
