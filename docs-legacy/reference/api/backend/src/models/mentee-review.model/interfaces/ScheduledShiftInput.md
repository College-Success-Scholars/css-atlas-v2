[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / ScheduledShiftInput

# Interface: ScheduledShiftInput

Defined in: [backend/src/models/mentee-review.model.ts:103](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L103)

A standing scheduled shift occurrence (one date of a weekday assignment).

## Properties

### sourceId

> **sourceId**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:104](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L104)

***

### kind

> **kind**: [`ShiftSessionKind`](../../session-log.model/type-aliases/ShiftSessionKind.md)

Defined in: [backend/src/models/mentee-review.model.ts:105](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L105)

***

### date

> **date**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:107](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L107)

Program-local calendar date, YYYY-MM-DD.

***

### startTime

> **startTime**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:109](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L109)

Program-local 24-hour start, HH:MM.

***

### endTime

> **endTime**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:111](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L111)

Program-local 24-hour end, HH:MM.
