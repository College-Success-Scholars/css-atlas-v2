[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / ShiftEvidence

# Interface: ShiftEvidence

Defined in: [backend/src/models/mentee-review.model.ts:168](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L168)

## Properties

### sourceId

> **sourceId**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:169](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L169)

***

### kind

> **kind**: [`ShiftSessionKind`](../../session-log.model/type-aliases/ShiftSessionKind.md)

Defined in: [backend/src/models/mentee-review.model.ts:170](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L170)

***

### date

> **date**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:171](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L171)

***

### scheduledStart

> **scheduledStart**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:172](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L172)

***

### scheduledEnd

> **scheduledEnd**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:173](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L173)

***

### scheduledMinutes

> **scheduledMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:174](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L174)

***

### loggedStart

> **loggedStart**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:176](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L176)

Matched logged interval clipped to the shift, merged across overlapping logs; null when none overlapped.

***

### loggedEnd

> **loggedEnd**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:177](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L177)

***

### overlapMinutes

> **overlapMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:179](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L179)

Positive raw overlap with logged intervals; a boundary touch is 0.

***

### status

> **status**: `"attended"` \| `"short"` \| `"no_show"` \| `"active"` \| `"upcoming"` \| `"unconfirmed"`

Defined in: [backend/src/models/mentee-review.model.ts:180](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L180)
