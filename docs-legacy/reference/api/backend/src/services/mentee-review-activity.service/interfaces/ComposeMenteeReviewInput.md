[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-activity.service](../README.md) / ComposeMenteeReviewInput

# Interface: ComposeMenteeReviewInput

Defined in: [backend/src/services/mentee-review-activity.service.ts:176](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L176)

## Properties

### asOf

> **asOf**: `Date`

Defined in: [backend/src/services/mentee-review-activity.service.ts:177](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L177)

***

### mentee

> **mentee**: `object`

Defined in: [backend/src/services/mentee-review-activity.service.ts:178](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L178)

#### uid

> `readonly` **uid**: `string` = `Schema.String`

#### fullName

> `readonly` **fullName**: `string` = `Schema.String`

#### email

> `readonly` **email**: `string`

Roster contact for follow-up drafts; null disables launch.

#### cohort?

> `readonly` `optional` **cohort?**: `number`

Entering cohort year from the roster. Optional so older responses keep the freshman-cutoff fallback.

***

### calendar

> **calendar**: `object`

Defined in: [backend/src/services/mentee-review-activity.service.ts:179](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L179)

#### semesterId

> `readonly` **semesterId**: `string`

#### semesterStart

> `readonly` **semesterStart**: `string`

Program-local semester bounds, ISO, or null when there is no active semester.

#### semesterEnd

> `readonly` **semesterEnd**: `string`

#### currentWeek

> `readonly` **currentWeek**: `number`

#### weeks

> `readonly` **weeks**: readonly `object`[]

#### noActiveWeek

> `readonly` **noActiveWeek**: `boolean` = `Schema.Boolean`

True when there is no active semester or the collection year has not started.

***

### selectedWeek

> **selectedWeek**: `number`

Defined in: [backend/src/services/mentee-review-activity.service.ts:180](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L180)

***

### targets

> **targets**: `Partial`\<`Record`\<[`ShiftSessionKind`](../../../models/session-log.model/type-aliases/ShiftSessionKind.md), `number` \| `null`\>\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:182](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L182)

Required minutes per session kind, straight from the roster.

***

### attendance

> **attendance**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<[`AttendanceEvidence`](../../mentee-review-attendance.adapter/interfaces/AttendanceEvidence.md)\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:183](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L183)

***

### wahf

> **wahf**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<`object`[]\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:184](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L184)

***

### tutoring

> **tutoring**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<`object`[]\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:185](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L185)

***

### meetingPreference

> **meetingPreference**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<\{ `weekday`: `number`; `meetingTime`: `string`; \}\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:186](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L186)
