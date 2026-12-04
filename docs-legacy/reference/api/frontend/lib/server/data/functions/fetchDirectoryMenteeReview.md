[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / fetchDirectoryMenteeReview

# Function: fetchDirectoryMenteeReview()

> **fetchDirectoryMenteeReview**(`uid`, `week?`): `Promise`\<[`MenteeReview`](../../../types/mentee-review/type-aliases/MenteeReview.md)\>

Defined in: [frontend/lib/server/data.ts:100](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L100)

GET /api/auth/mentees/:uid/directory-review — team-leader+ review for any
scholar with a mentor assignment (directory detail page).

## Parameters

### uid

`string`

### week?

`number`

## Returns

`Promise`\<[`MenteeReview`](../../../types/mentee-review/type-aliases/MenteeReview.md)\>
