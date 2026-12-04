[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee.service](../README.md) / getMenteeByUid

# Function: getMenteeByUid()

> **getMenteeByUid**(`menteeUid`): `Promise`\<\{ `scholar_uid`: `string`; `first_name`: `string`; `last_name`: `string`; `email`: `string`; `cohort?`: `number`; `fd_required`: `number`; `ss_required`: `number`; \}\>

Defined in: [backend/src/services/mentee.service.ts:174](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee.service.ts#L174)

One scholar with at least one `mentor_mentee` assignment, even when the
caller is not their mentor. RLS limits reads to team_leader+, and null means
the scholar is not anyone's mentee.

## Parameters

### menteeUid

`string`

## Returns

`Promise`\<\{ `scholar_uid`: `string`; `first_name`: `string`; `last_name`: `string`; `email`: `string`; `cohort?`: `number`; `fd_required`: `number`; `ss_required`: `number`; \}\>
