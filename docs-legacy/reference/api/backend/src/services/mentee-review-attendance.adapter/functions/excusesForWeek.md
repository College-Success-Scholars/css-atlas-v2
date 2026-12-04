[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-attendance.adapter](../README.md) / excusesForWeek

# Function: excusesForWeek()

> **excusesForWeek**(`excuses`, `weekStartYmd`): `Partial`\<`Record`\<[`ShiftSessionKind`](../../../models/session-log.model/type-aliases/ShiftSessionKind.md), [`WeekExcuseInput`](../../../models/mentee-review.model/interfaces/WeekExcuseInput.md)\>\>

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:92](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L92)

Lookup FD/SS excuses for one campus week from semester-wide evidence.

## Parameters

### excuses

[`ExcuseEvidence`](../interfaces/ExcuseEvidence.md)[]

### weekStartYmd

`string`

## Returns

`Partial`\<`Record`\<[`ShiftSessionKind`](../../../models/session-log.model/type-aliases/ShiftSessionKind.md), [`WeekExcuseInput`](../../../models/mentee-review.model/interfaces/WeekExcuseInput.md)\>\>
