[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-activity.service](../README.md) / latestWahfInWeek

# Function: latestWahfInWeek()

> **latestWahfInWeek**(`rows`, `weekNum`): `object`

Defined in: [backend/src/services/mentee-review-activity.service.ts:70](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L70)

WHAF has no reporting-week column, so the week is attributed from
`created_at`. Returns the latest submission attributed to `weekNum`.

## Parameters

### rows

`object`[]

### weekNum

`number`

## Returns

`object`

### sourceId

> **sourceId**: `string`

### submittedAt

> **submittedAt**: `Date`
