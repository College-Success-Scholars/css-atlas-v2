[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-attendance.adapter](../README.md) / fetchMenteeAttendanceEvidence

# Function: fetchMenteeAttendanceEvidence()

> **fetchMenteeAttendanceEvidence**(`params`): `Promise`\<[`AttendanceEvidence`](../interfaces/AttendanceEvidence.md)\>

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:282](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L282)

Bounded semester-wide reads for one scholar, mapped to evaluator evidence.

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

#### asOf

`Date`

## Returns

`Promise`\<[`AttendanceEvidence`](../interfaces/AttendanceEvidence.md)\>
