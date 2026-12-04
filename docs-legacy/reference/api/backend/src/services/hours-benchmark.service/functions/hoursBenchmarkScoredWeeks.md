[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/hours-benchmark.service](../README.md) / hoursBenchmarkScoredWeeks

# Function: hoursBenchmarkScoredWeeks()

> **hoursBenchmarkScoredWeeks**(`currentCampusWeek`): `object`

Defined in: [backend/src/services/hours-benchmark.service.ts:243](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/hours-benchmark.service.ts#L243)

Weeks 2 through the previous campus week. Null when that range is empty.

## Parameters

### currentCampusWeek

`number`

## Returns

`object`

### fromWeek

> `readonly` **fromWeek**: `number` = `Schema.Number`

### throughWeek

> `readonly` **throughWeek**: `number` = `Schema.Number`
