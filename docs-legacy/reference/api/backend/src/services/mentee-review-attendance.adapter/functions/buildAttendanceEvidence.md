[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-attendance.adapter](../README.md) / buildAttendanceEvidence

# Function: buildAttendanceEvidence()

> **buildAttendanceEvidence**(`params`): [`AttendanceEvidence`](../interfaces/AttendanceEvidence.md)

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:208](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L208)

Pure: map already-fetched rows into normalized evidence.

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

#### frontDeskRows

`object`[]

#### studyRows

`object`[]

#### asOf

`Date`

#### excuseRows?

`object`[]

## Returns

[`AttendanceEvidence`](../interfaces/AttendanceEvidence.md)
