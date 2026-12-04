[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-attendance.adapter](../README.md) / expandShiftOccurrences

# Function: expandShiftOccurrences()

> **expandShiftOccurrences**(`params`): [`ScheduledShiftInput`](../../../models/mentee-review.model/interfaces/ScheduledShiftInput.md)[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:124](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L124)

Expand active assignments into dated occurrences within [semesterStart, semesterEnd].

## Parameters

### params

#### scholarUid

`string`

#### semesterId

`string`

#### semesterStart

`Date`

#### semesterEnd

`Date`

#### assignments

[`ScholarShiftAssignment`](../../../models/session-log.model/interfaces/ScholarShiftAssignment.md)[]

## Returns

[`ScheduledShiftInput`](../../../models/mentee-review.model/interfaces/ScheduledShiftInput.md)[]
