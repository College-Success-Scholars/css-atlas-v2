[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / normalizeWeekIntervals

# Function: normalizeWeekIntervals()

> **normalizeWeekIntervals**(`intervals`, `weekStartMs`, `weekEndExclusiveMs`): [`NormalizedInterval`](../../../models/mentee-review.model/interfaces/NormalizedInterval.md)[]

Defined in: [backend/src/services/mentee-review-evaluator.ts:83](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L83)

Clip intervals to [start, end) and merge strictly-overlapping ones.
A boundary touch (next.start === current.end) is NOT an overlap and does
not merge. All inputs must share one `kind`. Source IDs are preserved.

## Parameters

### intervals

[`LoggedIntervalInput`](../../../models/mentee-review.model/interfaces/LoggedIntervalInput.md)[]

### weekStartMs

`number`

### weekEndExclusiveMs

`number`

## Returns

[`NormalizedInterval`](../../../models/mentee-review.model/interfaces/NormalizedInterval.md)[]
