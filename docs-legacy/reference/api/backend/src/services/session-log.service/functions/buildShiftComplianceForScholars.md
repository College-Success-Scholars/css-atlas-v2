[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/session-log.service](../README.md) / buildShiftComplianceForScholars

# Function: buildShiftComplianceForScholars()

> **buildShiftComplianceForScholars**(`scholarIds`, `assignments`, `frontDeskSessions`, `studySessionSessions`, `range`): `Map`\<`string`, [`ScholarShiftCompliance`](../../../models/session-log.model/interfaces/ScholarShiftCompliance.md)\>

Defined in: [backend/src/services/session-log.service.ts:493](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/session-log.service.ts#L493)

Builds assignment-aware compliance from already-paired sessions. This keeps
all classification in memory after the public service performs its batched reads.

## Parameters

### scholarIds

`string`[]

### assignments

[`ScholarShiftAssignment`](../../../models/session-log.model/interfaces/ScholarShiftAssignment.md)[]

### frontDeskSessions

`object`[]

### studySessionSessions

`object`[]

### range

[`ShiftComplianceDateRange`](../../../models/session-log.model/interfaces/ShiftComplianceDateRange.md)

## Returns

`Map`\<`string`, [`ScholarShiftCompliance`](../../../models/session-log.model/interfaces/ScholarShiftCompliance.md)\>
