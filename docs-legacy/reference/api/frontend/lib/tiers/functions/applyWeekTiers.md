[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/tiers](../README.md) / applyWeekTiers

# Function: applyWeekTiers()

> **applyWeekTiers**(`review`, `cohortOverride?`): [`MenteeReview`](../../types/mentee-review/type-aliases/MenteeReview.md)

Defined in: [frontend/lib/tiers.ts:91](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/tiers.ts#L91)

Attach display-only tiers to each hourly requirement in the loaded weeks.
The grid and detail cards share this data path so their tiers cannot disagree.

## Parameters

### review

[`MenteeReview`](../../types/mentee-review/type-aliases/MenteeReview.md)

### cohortOverride?

`number` = `null`

## Returns

[`MenteeReview`](../../types/mentee-review/type-aliases/MenteeReview.md)
