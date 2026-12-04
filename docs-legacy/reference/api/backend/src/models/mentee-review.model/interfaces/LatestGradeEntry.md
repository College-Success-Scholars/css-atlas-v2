[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / LatestGradeEntry

# Interface: LatestGradeEntry

Defined in: [backend/src/models/mentee-review.model.ts:242](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L242)

## Properties

### submissionId?

> `optional` **submissionId?**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:244](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L244)

Always emitted by the evaluator; optional for legacy single-submission DTOs.

***

### submittedAt?

> `optional` **submittedAt?**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:245](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L245)

***

### course

> **course**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:246](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L246)

***

### assessment

> **assessment**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:247](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L247)

***

### rawGrade

> **rawGrade**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:248](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L248)

***

### percent

> **percent**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:250](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L250)

Unambiguously parsed percent, or null when unsupported (letter, fraction, etc.).

***

### band

> **band**: `"green"` \| `"orange"` \| `"red"` \| `"neutral"`

Defined in: [backend/src/models/mentee-review.model.ts:251](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L251)

***

### comparison

> **comparison**: `object`

Defined in: [backend/src/models/mentee-review.model.ts:252](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L252)

#### direction

> `readonly` **direction**: `"up"` \| `"down"` \| `"equal"`

#### priorPercent

> `readonly` **priorPercent**: `number` = `Schema.Number`

#### priorAssessment

> `readonly` **priorAssessment**: `string`

***

### firstGrade

> **firstGrade**: `boolean`

Defined in: [backend/src/models/mentee-review.model.ts:254](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L254)

True only when no earlier same-course entry exists at all.
