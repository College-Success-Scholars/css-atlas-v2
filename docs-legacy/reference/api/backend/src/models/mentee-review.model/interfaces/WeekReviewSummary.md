[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / WeekReviewSummary

# Interface: WeekReviewSummary

Defined in: [backend/src/models/mentee-review.model.ts:231](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L231)

## Properties

### weekNumber

> **weekNumber**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:232](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L232)

***

### weekStart

> **weekStart**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:233](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L233)

***

### weekEnd

> **weekEnd**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:234](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L234)

***

### phase

> **phase**: `"current"` \| `"past"` \| `"future"`

Defined in: [backend/src/models/mentee-review.model.ts:235](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L235)

***

### hours

> **hours**: [`HourWeekSummary`](HourWeekSummary.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:237](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L237)

[front_desk, study_session] in stable order.

***

### wahf

> **wahf**: [`WahfWeekSummary`](WahfWeekSummary.md)

Defined in: [backend/src/models/mentee-review.model.ts:238](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L238)

***

### tutoring

> **tutoring**: `object`

Defined in: [backend/src/models/mentee-review.model.ts:239](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L239)

#### status

> `readonly` **status**: `"unknown"` \| `"recorded"` \| `"none"` = `tutoringStatus`

#### recordedAttendance

> `readonly` **recordedAttendance**: `boolean` = `Schema.Boolean`

#### reports

> `readonly` **reports**: readonly `object`[]
