[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/schedule-board.service](../README.md) / replaceScholarStandingShifts

# Function: replaceScholarStandingShifts()

> **replaceScholarStandingShifts**(`uid`, `shiftsInput`): `Promise`\<\{ `uid`: `string`; `shifts`: readonly `object`[]; \}\>

Defined in: [backend/src/services/schedule-board.service.ts:234](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/schedule-board.service.ts#L234)

Soft-deactivate every active FD/SS standing row for the scholar in the
active semester, then insert the replacement set (same pattern as
scripts/update-scholar-schedule.py). Empty `shifts` clears the schedule.

## Parameters

### uid

`string`

### shiftsInput

readonly `object`[]

## Returns

`Promise`\<\{ `uid`: `string`; `shifts`: readonly `object`[]; \}\>
