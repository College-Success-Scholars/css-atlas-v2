[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / EvaluateWeekInput

# Interface: EvaluateWeekInput

Defined in: [backend/src/models/mentee-review.model.ts:272](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L272)

## Properties

### weekNumber

> **weekNumber**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:273](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L273)

***

### weekStart

> **weekStart**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:275](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L275)

Program-local Monday 00:00.

***

### weekEnd

> **weekEnd**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:277](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L277)

Program-local Sunday 00:00 (display end).

***

### asOf

> **asOf**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:279](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L279)

Single injected instant; all temporal decisions derive from it.

***

### shifts

> **shifts**: [`ScheduledShiftInput`](ScheduledShiftInput.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:280](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L280)

***

### logs

> **logs**: [`LoggedIntervalInput`](LoggedIntervalInput.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:281](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L281)

***

### openSignIns?

> `optional` **openSignIns?**: [`OpenSignInEvidence`](OpenSignInEvidence.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:283](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L283)

Sign-ins with no sign-out; displayed but never counted.

***

### nonTerminalDates?

> `optional` **nonTerminalDates?**: `string`[]

Defined in: [backend/src/models/mentee-review.model.ts:288](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L288)

Program-local dates (YYYY-MM-DD) carrying open or unmatched evidence.
A no-show is never confirmed on these dates (task 3.3).

***

### targets

> **targets**: `Partial`\<`Record`\<[`ShiftSessionKind`](../../session-log.model/type-aliases/ShiftSessionKind.md), `number` \| `null`\>\>

Defined in: [backend/src/models/mentee-review.model.ts:290](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L290)

Required minutes per session kind (roster `fd_required` / `ss_required`).

***

### excuses?

> `optional` **excuses?**: `Partial`\<`Record`\<[`ShiftSessionKind`](../../session-log.model/type-aliases/ShiftSessionKind.md), [`WeekExcuseInput`](WeekExcuseInput.md)\>\>

Defined in: [backend/src/models/mentee-review.model.ts:292](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L292)

Excuse minutes + note per kind for this campus week (missing → 0 / null).

***

### wahf

> **wahf**: [`WahfEvidence`](WahfEvidence.md)

Defined in: [backend/src/models/mentee-review.model.ts:293](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L293)

***

### tutoring

> **tutoring**: [`TutoringEvidenceInput`](TutoringEvidenceInput.md)

Defined in: [backend/src/models/mentee-review.model.ts:294](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L294)
