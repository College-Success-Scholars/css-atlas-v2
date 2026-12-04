[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/types/mentee-review](../README.md) / MenteeReviewClientProps

# Interface: MenteeReviewClientProps

Defined in: [frontend/lib/types/mentee-review.ts:40](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L40)

## Properties

### mentees

> **mentees**: [`MenteeOption`](MenteeOption.md)[]

Defined in: [frontend/lib/types/mentee-review.ts:41](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L41)

***

### review

> **review**: [`MenteeReview`](../type-aliases/MenteeReview.md)

Defined in: [frontend/lib/types/mentee-review.ts:43](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L43)

Null when the caller has no assigned mentees.

***

### selectedWeek

> **selectedWeek**: `number`

Defined in: [frontend/lib/types/mentee-review.ts:45](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L45)

Selected campus week from the URL `week` param.

***

### detailPath?

> `optional` **detailPath?**: `string`

Defined in: [frontend/lib/types/mentee-review.ts:50](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L50)

Directory detail view path. When present, hides the mentee switcher and
MCF bar and keeps week navigation on that path.

***

### onNavigateWeek?

> `optional` **onNavigateWeek?**: (`week`, `uid`) => `void`

Defined in: [frontend/lib/types/mentee-review.ts:55](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L55)

Optional in-place week navigation (e.g. modal hosts). When set, used
instead of router.push for semester-grid / mentee switches.

#### Parameters

##### week

`number`

##### uid

`string`

#### Returns

`void`
