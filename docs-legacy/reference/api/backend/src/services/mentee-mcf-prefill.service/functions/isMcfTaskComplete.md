[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-mcf-prefill.service](../README.md) / isMcfTaskComplete

# Function: isMcfTaskComplete()

> **isMcfTaskComplete**(`hours`): `boolean`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:55](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L55)

A task counts only against a POSITIVE current-week target and at >= 90% of
the UNROUNDED total, regardless of whether a no-show occurred.

## Parameters

### hours

[`HourWeekSummary`](../../../models/mentee-review.model/interfaces/HourWeekSummary.md)

## Returns

`boolean`
