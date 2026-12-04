[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / fetchMenteeReview

# Function: fetchMenteeReview()

> **fetchMenteeReview**(`uid`, `week?`): `Promise`\<[`MenteeReview`](../../../types/mentee-review/type-aliases/MenteeReview.md)\>

Defined in: [frontend/lib/server/data.ts:92](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L92)

GET /api/auth/mentees/:uid/review — authorized review (own meeting preference included).

## Parameters

### uid

`string`

### week?

`number`

## Returns

`Promise`\<[`MenteeReview`](../../../types/mentee-review/type-aliases/MenteeReview.md)\>
