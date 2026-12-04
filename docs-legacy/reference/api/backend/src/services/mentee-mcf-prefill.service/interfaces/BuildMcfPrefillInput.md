[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-mcf-prefill.service](../README.md) / BuildMcfPrefillInput

# Interface: BuildMcfPrefillInput

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:61](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L61)

## Properties

### mentor

> **mentor**: `object`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:62](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L62)

#### fullName

> **fullName**: `string`

#### uid

> **uid**: `string`

***

### mentee

> **mentee**: `object`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:63](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L63)

#### fullName

> **fullName**: `string`

#### uid

> **uid**: `string`

***

### weekStartMonday

> **weekStartMonday**: `Date`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:65](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L65)

Program-local Monday of the current week as an instant.

***

### currentWeek

> **currentWeek**: [`WeekReviewSummary`](../../../models/mentee-review.model/interfaces/WeekReviewSummary.md)

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:66](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L66)

***

### meetingPreference

> **meetingPreference**: `object`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:67](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L67)

#### weekday

> `readonly` **weekday**: `number` = `Schema.Number`

ISO weekday 1-7.

#### meetingTime

> `readonly` **meetingTime**: `string` = `Schema.String`

Program-local 24-hour "HH:MM".

***

### asOf

> **asOf**: `Date`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:68](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L68)
