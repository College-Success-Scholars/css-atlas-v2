[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-activity.service](../README.md) / getMenteeReviewByMentorKey

# Function: getMenteeReviewByMentorKey()

> **getMenteeReviewByMentorKey**(`params`): `Promise`\<[`MenteeReview`](../../../models/mentee-review.model/interfaces/MenteeReview.md)\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:357](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L357)

Authorized review for one mentee. Returns null when the mentee is not among
the caller's assignments (RLS-scoped roster) so the controller can 404 without
enumerating records.

## Parameters

### params

#### mentorKey

`string`

#### menteeUid

`string`

#### selectedWeek

`number`

#### asOf?

`Date`

## Returns

`Promise`\<[`MenteeReview`](../../../models/mentee-review.model/interfaces/MenteeReview.md)\>
