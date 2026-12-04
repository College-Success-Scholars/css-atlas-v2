[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/session-no-shows.logic](../README.md) / findFrontDeskNoShows

# Function: findFrontDeskNoShows()

> **findFrontDeskNoShows**(`assignments`, `logs`, `now`, `lateThresholdMinutes?`): [`MissedShiftOccurrence`](../interfaces/MissedShiftOccurrence.md)[]

Defined in: [backend/src/services/session-no-shows.logic.ts:78](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/session-no-shows.logic.ts#L78)

## Parameters

### assignments

[`ScholarShiftAssignment`](../../../models/session-log.model/interfaces/ScholarShiftAssignment.md)[]

### logs

`object`[]

### now

`Date`

### lateThresholdMinutes?

`number` = `15`

## Returns

[`MissedShiftOccurrence`](../interfaces/MissedShiftOccurrence.md)[]
