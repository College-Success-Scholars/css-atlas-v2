[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-activity.service](../README.md) / getMenteeReviewByUid

# Function: getMenteeReviewByUid()

> **getMenteeReviewByUid**(`params`): `Promise`\<[`MenteeReview`](../../../models/mentee-review.model/interfaces/MenteeReview.md)\>

Defined in: [backend/src/services/mentee-review-activity.service.ts:384](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L384)

Team-leader review for any scholar with a `mentor_mentee` assignment, used by
the directory detail page. The viewer is not necessarily the mentor, so no
meeting preference is read; the field is null and the UI omits its editor.

## Parameters

### params

#### menteeUid

`string`

#### selectedWeek

`number`

#### asOf?

`Date`

## Returns

`Promise`\<[`MenteeReview`](../../../models/mentee-review.model/interfaces/MenteeReview.md)\>
